import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { BaseEntityHandle, type EntityRef } from "../single/base-handle"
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
	if (typeof ref === "string") {
		return new ManagedSwitch({ entity_id: ref })
	} else if (typeof ref === "object") {
		return new ManagedSwitch(ref)
	} else {
		return new ManagedSwitch(BaseEntityHandle.fromScriptInstance(ref))
	}
}

export class ManagedSwitch extends ManagedEntity<typeof SwitchEntity>(
	SwitchEntity
) {
	async setState(state: SwitchState) {
		await this.setData({ state })
	}
}
