import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { BaseEntityHandle, type EntityRef } from "../single/base-handle"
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
	if (typeof ref === "string") {
		return new ManagedCover({ entity_id: ref })
	} else if (typeof ref === "object") {
		return new ManagedCover(ref)
	} else {
		return new ManagedCover(BaseEntityHandle.fromScriptInstance(ref))
	}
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
