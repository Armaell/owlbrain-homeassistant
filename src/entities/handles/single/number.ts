import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export function numberEntity(ref: string | EntityRef | any): NumberEntity {
	return new NumberEntity(resolveEntityRef(ref))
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
