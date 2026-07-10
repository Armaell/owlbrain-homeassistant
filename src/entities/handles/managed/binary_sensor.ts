import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import { type EntityRef, resolveEntityRef } from "../single/base-handle"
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
	return new ManagedBinarySensor(resolveEntityRef(ref))
}

export class ManagedBinarySensor extends ManagedEntity<
	typeof BinarySensorEntity
>(BinarySensorEntity) {
	async setState(state: BinarySensorState) {
		await this.setData({ state })
	}
}
