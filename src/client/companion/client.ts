import type { Connection } from "home-assistant-js-websocket"
import type { HomeAssistantIntegrationResolvedConfig } from "../../integration"
import type {
	CompanionDeleteDevice,
	CompanionDeleteEntity,
	CompanionListDevicesResponse,
	CompanionListEntitiesResponse,
	CompanionUpdateEntity,
	CompanionUpsertDevice,
	CompanionUpsertDeviceResponse,
	CompanionUpsertEntity,
	CompanionUpsertEntityResponse
} from "./types"
import { CompanionError, CompanionNotAvailableError } from "../../errors"

/**
 * Client for interacting with the Owlbrain Companion integration.
 */
export class CompanionClient {
	private namespace: string[]
	constructor(
		private config: HomeAssistantIntegrationResolvedConfig,
		private conn: Connection
	) {
		this.namespace = [config.name, "client", "companion"]
	}

	private async sendMessagePromise<R>(
		...args: Parameters<typeof this.conn.sendMessagePromise>
	): Promise<R> {
		try {
			const d = await this.conn.sendMessagePromise<R>(...args)
			return d as any
		} catch (e: any) {
			const err = typeof e === "object" && e !== null ? e : { code: e }

			if ("code" in err) {
				switch (err.code) {
					case "unknown_command":
					case 3:
						throw new CompanionNotAvailableError({ namespace: this.namespace })

					default:
						throw new CompanionError({
							namespace: this.namespace,
							code: err.code,
							message: err.message ?? String(err)
						})
				}
			}

			throw e
		}
	}

	/** Get the companion protocol version. */
	async version(): Promise<{ version: number }> {
		return this.sendMessagePromise({
			type: "owlbrain/version"
		})
	}

	/**
	 * Enable receiving `owlbrain_entity_action` messages.
	 * This is also required to make managed entities be displayed as online
	 */
	async subscribe(): Promise<void> {
		return this.sendMessagePromise({
			type: "owlbrain/subscribe",
			namespace: this.config.name
		})
	}

	/**
	 * Stop receiving `owlbrain_entity_action` messages.
	 * Make all managed entities offline
	 */
	async unsubscribe(): Promise<void> {
		return this.sendMessagePromise({
			type: "owlbrain/unsubscribe",
			namespace: this.config.name
		})
	}

	async listDevices(): Promise<CompanionListDevicesResponse> {
		return this.sendMessagePromise({
			type: "owlbrain/list_devices",
			namespace: this.config.name
		})
	}

	async upsertDevice(
		args: CompanionUpsertDevice
	): Promise<CompanionUpsertDeviceResponse> {
		const { device_id, ...metadata } = args
		return this.sendMessagePromise({
			type: "owlbrain/upsert_device",
			namespace: this.config.name,
			device_id,
			metadata
		})
	}

	/** Delete a device and all its entities */
	async deleteDevice(args: CompanionDeleteDevice) {
		return this.sendMessagePromise({
			type: "owlbrain/delete_device",
			device_id: args.device_id,
			namespace: this.config.name
		})
	}

	async listEntities(): Promise<CompanionListEntitiesResponse> {
		return this.sendMessagePromise({
			type: "owlbrain/list_entities",
			namespace: this.config.name
		})
	}

	async upsertEntity(
		args: CompanionUpsertEntity
	): Promise<CompanionUpsertEntityResponse> {
		const { entity_id, ...metadata } = args

		return this.sendMessagePromise({
			type: "owlbrain/upsert_entity",
			namespace: this.config.name,
			entity_id,
			metadata
		})
	}

	async updateEntity(args: CompanionUpdateEntity): Promise<any> {
		const { entity_id, ...data } = args

		return this.sendMessagePromise({
			type: "owlbrain/update_entity",
			namespace: this.config.name,
			entity_id,
			data
		})
	}

	async deleteEntity(args: CompanionDeleteEntity) {
		return this.sendMessagePromise({
			type: "owlbrain/delete_entity",
			entity_id: args.entity_id,
			namespace: this.config.name
		})
	}
}
