import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { type EntityRef, resolveEntityRef } from "../single/base-handle"
import { CoverEntity, type CoverState } from "../single/cover"
import { ManagedEntity } from "./base-mixin"

type ManagedCoverEntityData = {
	state?: CoverState
	position?: number
	tilt_position?: number
}

export type OwlManagedCoverEntityActionEvent =
	OwlManagedEntityActionEvent<ManagedCoverEntityData>
export type OnManagedCoverEntityActionReturn =
	OnManagedEntityActionReturn<ManagedCoverEntityData>

export function managedCoverEntity(
	ref: string | EntityRef | any
): ManagedCover {
	return new ManagedCover(resolveEntityRef(ref))
}

export class ManagedCover extends ManagedEntity<typeof CoverEntity>(
	CoverEntity
) {
	async setState(state: CoverState) {
		await this.setData({ state })
	}

	async setPosition(percent: number): Promise<undefined> {
		await this.setData({ position: percent })
	}

	async setTiltPosition(tilt_position: number) {
		await this.setData({ tilt_position })
	}
}
