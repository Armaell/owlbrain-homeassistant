import type { Logger } from "owlbrain-core"
import { CompanionNotAvailableError } from "../errors"
import type {
	CompanionUpsertDevice,
	CompanionUpsertEntity
} from "../client/companion/types"
import type { Client } from "../client/client"
import type { CompanionStateMachineActor } from "../client/companion/connection-manager.state"

export type OwlManagedConfig = {
	devices?: CompanionUpsertDevice[]
	entities: CompanionUpsertEntity[]
}

type SyncEntry = { id: string; kind: "entity" | "device" }

function syncEntryKey(entry: SyncEntry): string {
	return `${entry.kind}:${entry.id}`
}

export class ManagedRegistry {
	private readonly logger: Logger

	private devices = new Map<string, CompanionUpsertDevice>()
	private entities = new Map<string, CompanionUpsertEntity>()

	/**
	 * List of entities/devices to upsert to the companion
	 * This delay the command until the websocket is ready
	 */
	private unsynced = new Map<string, SyncEntry>()

	constructor(
		config: OwlManagedConfig | undefined,
		private client: Client,
		companionState: CompanionStateMachineActor,
		logger: Logger
	) {
		this.logger = logger.child(["entity", "managed-registry"])

		config?.devices?.forEach((device) => this.addDevice(device))
		config?.entities?.forEach((entity) => this.addEntity(entity))

		companionState.subscribe((state) => {
			if (state.matches("available"))
				void this.sync().catch((e) =>
					this.logger.error("Unexpected error while syncing with companion", e)
				)
		})
	}

	addEntity(entity: CompanionUpsertEntity) {
		this.entities.set(entity.entity_id, entity)
		const entry: SyncEntry = { id: entity.entity_id, kind: "entity" }
		this.unsynced.set(syncEntryKey(entry), entry)
	}

	addDevice(device: CompanionUpsertDevice) {
		this.devices.set(device.device_id, device)
		const entry: SyncEntry = { id: device.device_id, kind: "device" }
		this.unsynced.set(syncEntryKey(entry), entry)
	}

	async sync() {
		// Upsert
		let companionUnavailable = false
		for (const entry of Array.from(this.unsynced.values())) {
			try {
				if (entry.kind === "device") await this.syncDevice(entry)
				if (entry.kind === "entity") await this.syncEntity(entry)
				this.unsynced.delete(syncEntryKey(entry))
			} catch (e) {
				if (e instanceof CompanionNotAvailableError) {
					this.logger.error(e.message)
					companionUnavailable = true
					break
				}
				this.logger.error(
					`Error while trying to sync managed ${entry.id} with home assistant`,
					e
				)
			}
		}

		if (companionUnavailable) return

		// Delete missing
		try {
			await this.deleteRemovedEntities()
			await this.deleteRemovedDevices()
		} catch (e) {
			if (e instanceof CompanionNotAvailableError) {
				this.logger.error(e.message)
				return
			}
			throw e
		}
	}

	private async syncDevice(entry: SyncEntry) {
		const device = this.devices.get(entry.id)
		if (!device) return

		const result = await this.client?.companion?.upsertDevice(device)

		if (result?.action === "created")
			this.logger.debug("$Created device", device.device_id)
		else if (result?.action === "updated")
			this.logger.debug("Updated device", device.device_id)
	}

	private async syncEntity(entry: SyncEntry) {
		const entity = this.entities.get(entry.id)
		if (!entity) return

		const result = await this.client?.companion?.upsertEntity(entity)

		if (result?.action === "created") {
			this.logger.debug("Created entity", entity.entity_id)
			if (result.entity.entity_id !== entity.entity_id)
				this.logger.warn(
					`Could not secure the requested entity_id ${entity.entity_id}. Got ${result.entity.entity_id} instead`
				)
		} else if (result?.action === "updated")
			this.logger.debug("Updated entity", entity.entity_id)
	}

	private async deleteRemovedEntities() {
		const existing = await this.client?.companion?.listEntities()

		for (const existingId of existing?.entities ?? []) {
			if (!this.entities.has(existingId)) {
				await this.client?.companion?.deleteEntity({ entity_id: existingId })
				this.logger.info(
					`Entity ${existingId} has been removed from the managed list. It has been deleted`
				)
			}
		}
	}

	private async deleteRemovedDevices() {
		const existing = await this.client?.companion?.listDevices()

		for (const existingId of existing?.devices ?? []) {
			if (!this.devices.has(existingId)) {
				await this.client?.companion?.deleteDevice({ device_id: existingId })
				this.logger.info(
					`Device ${existingId} has been removed from the managed list. It has been deleted`
				)
			}
		}
	}

	hasEntityId(entity_id: string) {
		return this.entities.has(entity_id)
	}
}
