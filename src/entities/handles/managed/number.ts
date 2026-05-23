import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { BaseEntityHandle, type EntityRef } from "../single/base-handle"
import { NumberEntity, type NumberState } from "../single/number"
import { ManagedEntity } from "./base-mixin"

type ManagedNumberEntityData = {
	state?: NumberState
}

export type OwlManagedNumberEntityActionEvent =
	OwlManagedEntityActionEvent<ManagedNumberEntityData>
export type OnManagedNumberEntityActionReturn =
	OnManagedEntityActionReturn<ManagedNumberEntityData>

export function managedNumberEntity(
	ref: string | EntityRef | any
): ManagedNumber {
	if (typeof ref === "string") {
		return new ManagedNumber({ entity_id: ref })
	} else if (typeof ref === "object") {
		return new ManagedNumber(ref)
	} else {
		return new ManagedNumber(BaseEntityHandle.fromScriptInstance(ref))
	}
}

export class ManagedNumber extends ManagedEntity<typeof NumberEntity>(
	NumberEntity
) {
	async setState(state: NumberState) {
		await this.setData({ state })
	}
}
