import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { BaseEntityHandle, type EntityRef } from "../single/base-handle"
import { SensorEntity, type SensorState } from "../single/sensor"
import { ManagedEntity } from "./base-mixin"

type ManagedSensorEntityData = {
	state?: SensorState
}

export type OwlManagedSensorEntityActionEvent =
	OwlManagedEntityActionEvent<ManagedSensorEntityData>
export type OnManagedSensorEntityActionReturn =
	OnManagedEntityActionReturn<ManagedSensorEntityData>

export function managedSensorEntity(
	ref: string | EntityRef | any
): ManagedSensor {
	if (typeof ref === "string") {
		return new ManagedSensor({ entity_id: ref })
	} else if (typeof ref === "object") {
		return new ManagedSensor(ref)
	} else {
		return new ManagedSensor(BaseEntityHandle.fromScriptInstance(ref))
	}
}

export class ManagedSensor extends ManagedEntity<typeof SensorEntity>(
	SensorEntity
) {
	async setState(state: SensorState) {
		await this.setData({ state })
	}
}
