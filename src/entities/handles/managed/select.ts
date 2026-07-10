import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { type EntityRef, resolveEntityRef } from "../single/base-handle"
import { SelectEntity } from "../single/select"
import { ManagedEntity } from "./base-mixin"

type ManagedSelectEntityData = {
	option?: string
}

export type OwlManagedSelectEntityActionEvent =
	OwlManagedEntityActionEvent<ManagedSelectEntityData>
export type OnManagedSelectEntityActionReturn =
	OnManagedEntityActionReturn<ManagedSelectEntityData>

export function managedSelectEntity(
	ref: string | EntityRef | any
): ManagedSelect {
	return new ManagedSelect(resolveEntityRef(ref))
}

export class ManagedSelect extends ManagedEntity<typeof SelectEntity>(
	SelectEntity
) {
	async setState(state: string) {
		await this.setData({ state })
	}
}
