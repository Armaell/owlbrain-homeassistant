import type { EntityRef } from "./base-handle"
import { BaseEntityHandle, resolveEntityRef } from "./base-handle"

export function sensorEntity(ref: string | EntityRef | any): SensorEntity {
	return new SensorEntity(resolveEntityRef(ref))
}
export type SensorState = string

export class SensorEntity extends BaseEntityHandle {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["sensor"]
		})
	}

	deviceClass(): string | undefined {
		return this.attributes?.device_class
	}
}
