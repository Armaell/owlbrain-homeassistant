export {
	HomeAssistantIntegration,
	type HomeAssistantIntegrationConfig
} from "./integration"
export type {
	OwlEntityUpdatedEvent,
	OwlZoneChangedEvent,
	OwlManagedEntityActionEvent
} from "./types"
export { EntityScript } from "./decorators/entity-script"
export { ManagedEntityScript } from "./decorators/managed-entity-script"
export { OnStateChange, type OnStateConfig } from "./decorators/on-state-change"
export { OnZoneChange, type OnZoneConfig } from "./decorators/on-zone-change"
export {
	OnManagedEntityAction,
	type OnManagedEntityActionConfig,
	type OnManagedEntityActionReturn
} from "./decorators/on-managed-entity-action"
export { Client as HomeAssistantClient } from "./client/client"
export * from "./errors"
export type { EntityTarget } from "./entities/types"
export * from "./entities/handles/single"
export * from "./entities/handles/group"
export * from "./entities/handles/managed"
export type {
	CompanionUpsertBinarySensorEntity as CompanionBinarySensorEntity,
	CompanionUpsertButtonEntity as CompanionButtonEntity,
	CompanionUpsertCoverEntity as CompanionCoverEntity,
	CompanionUpsertLightEntity as CompanionLightEntity,
	CompanionUpsertNumberEntity as CompanionNumberEntity,
	CompanionUpsertSelectEntity as CompanionSelectEntity,
	CompanionUpsertSensorEntity as CompanionSensorEntity,
	CompanionUpsertSwitchEntity as CompanionSwitchEntity
} from "./client/companion/types"
