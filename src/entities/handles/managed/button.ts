import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"

type OnManagedButtonEntityData = {}

export type OwlManagedButtonEntityActionEvent =
	OwlManagedEntityActionEvent<OnManagedButtonEntityData>
export type OnManagedButtonEntityActionReturn =
	OnManagedEntityActionReturn<OnManagedButtonEntityData>
