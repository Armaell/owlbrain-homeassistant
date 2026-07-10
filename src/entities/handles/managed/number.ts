import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { type EntityRef, resolveEntityRef } from "../single/base-handle"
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
	return new ManagedNumber(resolveEntityRef(ref))
}

export class ManagedNumber extends ManagedEntity<typeof NumberEntity>(
	NumberEntity
) {
	async setState(state: NumberState) {
		await this.setData({ state })
	}
}
