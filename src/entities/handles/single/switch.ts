import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export type SwitchState = "on" | "off" | "unknown" | "unavailable"

export function switchEntity(ref: string | EntityRef | any): SwitchEntity {
	return new SwitchEntity(resolveEntityRef(ref))
}

export class SwitchEntity extends BaseEntityHandleWithState<SwitchState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["switch"]
		})
	}

	async turnOn() {
		return this.action("turn_on")
	}

	async turnOff() {
		return this.action("turn_off")
	}

	async toggle() {
		return this.action("toggle")
	}
}
