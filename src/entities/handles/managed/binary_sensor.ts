import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import { BaseEntityHandle, type EntityRef } from "../single/base-handle"
import {
	BinarySensorEntity,
	type BinarySensorState
} from "../single/binary-sensor"
import { ManagedEntity } from "./base-mixin"

type OnManagedBinarySensorEntityData = {
	state?: BinarySensorState
}

export type OwlManagedBinarySensorEntityActionEvent = never
export type OnManagedBinarySensorEntityActionReturn =
	OnManagedEntityActionReturn<OnManagedBinarySensorEntityData>

export function managedBinarySensorEntity(
	ref: string | EntityRef | any
): ManagedBinarySensor {
	if (typeof ref === "string") {
		return new ManagedBinarySensor({ entity_id: ref })
	} else if (typeof ref === "object") {
		return new ManagedBinarySensor(ref)
	} else {
		return new ManagedBinarySensor(BaseEntityHandle.fromScriptInstance(ref))
	}
}

export class ManagedBinarySensor extends ManagedEntity<
	typeof BinarySensorEntity
>(BinarySensorEntity) {
	async setState(state: BinarySensorState) {
		await this.setData({ state })
	}
}
