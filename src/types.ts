import type { OwlEvent } from "owlbrain-core"
import type { HAStateChangedEvent } from "./client/ws/types"

export interface OwlEntityUpdatedEvent extends OwlEvent, HAStateChangedEvent {}
export interface OwlZoneChangedEvent extends OwlEvent, HAStateChangedEvent {
	from: string
	to: string
}
export interface OwlManagedEntityActionEvent<
	TData = Record<string, any>
> extends OwlEvent {
	data: { entity_id: string; action: string; data: TData }
}
