import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export function binarySensorEntity(
	ref: string | EntityRef | any
): BinarySensorEntity {
	return new BinarySensorEntity(resolveEntityRef(ref))
}
export type BinarySensorState = "on" | "off" | "unknown" | "unavailable"

export class BinarySensorEntity extends BaseEntityHandleWithState<BinarySensorState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["binary_sensor"]
		})
	}

	deviceClass(): string | undefined {
		return this.attributes?.device_class
	}
}
