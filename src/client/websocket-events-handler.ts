import type { Logger } from "owlbrain-core"
import { type EventBus, container } from "owlbrain-core"
import type { HomeAssistantIntegrationResolvedConfig } from "../integration"
import type {
	OwlEntityUpdatedEvent,
	OwlManagedEntityActionEvent,
	OwlZoneChangedEvent
} from "../types"
import type { EntitiesCache } from "../entities/entities-cache"
import type {
	HAAreaRegistryCreatedEvent,
	HAAreaRegistryRemovedEvent,
	HAAreaRegistryUpdatedEvent,
	HAEntityRegistryCreatedEvent,
	HAEntityRegistryRemovedEvent,
	HAEntityRegistryUpdatedEvent,
	HAStateChangedEvent
} from "./ws/types"

export class WebsocketEventsHandler {
	private _entitiesCache: EntitiesCache | undefined
	private readonly logger: Logger
	constructor(
		private config: HomeAssistantIntegrationResolvedConfig,
		private eventBus: EventBus,
		logger: Logger
	) {
		this.logger = logger.child(["handler"])
	}

	private wrapEachInTryCatch<
		T extends Record<string, (ev: any) => Promise<void>>
	>(handlers: T): T {
		const wrapped = {} as T

		for (const [key, handler] of Object.entries(handlers)) {
			wrapped[key as keyof T] = (async (ev: any) => {
				try {
					await handler(ev)
				} catch (err) {
					this.logger.error(`error while handling message "${key}":`, err)
				}
			}) as T[keyof T]
		}

		return wrapped
	}

	private get entitiesCache() {
		if (!this._entitiesCache)
			this._entitiesCache = container.resolve([
				this.config.name,
				"entity",
				"cache"
			])
		return this._entitiesCache!
	}

	public readonly eventHandlers: Record<string, (ev: any) => Promise<void>> =
		this.wrapEachInTryCatch({
			state_changed: async (ev: HAStateChangedEvent) => {
				this.entitiesCache.updateFromStateChangedEvent(ev)
				await this.eventBus.emit<OwlEntityUpdatedEvent>({
					namespace: this.config.name,
					name: "entity_updated",
					...ev,
					datetime: new Date(ev.time_fired)
				})
				await this.onZoneChange(ev)
			},

			entity_registry_created: async (ev: HAEntityRegistryCreatedEvent) =>
				this.entitiesCache.createFromEntityRegistryEvent(ev),

			entity_registry_updated: async (ev: HAEntityRegistryUpdatedEvent) =>
				this.entitiesCache.updateFromEntityRegistryEvent(ev),

			entity_registry_removed: async (ev: HAEntityRegistryRemovedEvent) =>
				this.entitiesCache.removeFromEntityRegistryEvent(ev),

			area_registry_created: async (ev: HAAreaRegistryCreatedEvent) =>
				this.entitiesCache.createFromAreaRegistryEvent(ev),

			area_registry_updated: async (ev: HAAreaRegistryUpdatedEvent) =>
				this.entitiesCache.updateFromAreaRegistryEvent(ev),

			area_registry_removed: async (ev: HAAreaRegistryRemovedEvent) =>
				this.entitiesCache.removeFromAreaRegistryEvent(ev)
		})

	public readonly messageHandlers: Record<string, (ev: any) => Promise<void>> =
		this.wrapEachInTryCatch({
			owlbrain_entity_action: async (ev) => this.onCompanionEntityAction(ev)
		})

	/**
	 * If entity has changed zone, emit event
	 */
	private async onZoneChange(ev: HAStateChangedEvent) {
		const { entity_id, old_state, new_state } = ev.data
		const isDeviceTracker = entity_id.startsWith("device_tracker.")

		let fromZone = null
		if (old_state) {
			fromZone = isDeviceTracker
				? old_state.state
				: (old_state?.attributes?.zone ?? null)
		}
		const toZone =
			(isDeviceTracker ? new_state?.state : new_state?.attributes?.zone) ?? null

		if (fromZone !== toZone) {
			await this.eventBus.emit<OwlZoneChangedEvent>({
				...ev,
				namespace: this.config.name,
				name: "zone_change",
				from: fromZone,
				to: toZone,
				datetime: new Date(ev.time_fired)
			})
		}
	}

	public async onCompanionEntityAction(ev: any) {
		await this.eventBus.emit<OwlManagedEntityActionEvent>({
			namespace: this.config.name,
			name: "managed_entity_action",
			data: {
				entity_id: ev.entity_id,
				action: ev.action,
				data: ev.data
			},
			datetime: new Date(ev.time_fired)
		})
	}
}
