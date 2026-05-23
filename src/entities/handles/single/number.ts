import type { EntityRef } from "./base-handle"
import { BaseEntityHandle, BaseEntityHandleWithState } from "./base-handle"

export function numberEntity(ref: string | EntityRef | any): NumberEntity {
	if (typeof ref === "string") {
		return new NumberEntity({ entity_id: ref })
	} else if (typeof ref === "object" && "entity_id" in ref) {
		return new NumberEntity(ref)
	} else {
		return new NumberEntity(BaseEntityHandle.fromScriptInstance(ref))
	}
}
export type NumberState = string

export class NumberEntity extends BaseEntityHandleWithState<NumberState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["number", "input_number"]
		})
	}

	get min(): number {
		return this.attributes?.min
	}

	get max(): number {
		return this.attributes?.max
	}

	get step(): number {
		return this.attributes?.step
	}

	get mode(): "slider" | "box" {
		return this.attributes?.step
	}
}
