import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { type EntityRef, resolveEntityRef } from "../single/base-handle"
import { SwitchEntity, type SwitchState } from "../single/switch"
import { ManagedEntity } from "./base-mixin"

type ManagedSwitchEntityData = {
	state?: SwitchState
}

export type OwlManagedSwitchEntityActionEvent =
	OwlManagedEntityActionEvent<ManagedSwitchEntityData>
export type OnManagedSwitchEntityActionReturn =
	OnManagedEntityActionReturn<ManagedSwitchEntityData>

export function managedSwitchEntity(
	ref: string | EntityRef | any
): ManagedSwitch {
	return new ManagedSwitch(resolveEntityRef(ref))
}

export class ManagedSwitch extends ManagedEntity<typeof SwitchEntity>(
	SwitchEntity
) {
	async setState(state: SwitchState) {
		await this.setData({ state })
	}
}
