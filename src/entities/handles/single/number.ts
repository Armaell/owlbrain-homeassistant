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

	get min(): number | undefined {
		return this.attributes?.min
	}

	get max(): number | undefined {
		return this.attributes?.max
	}

	get step(): number | undefined {
		return this.attributes?.step
	}

	get mode(): "auto" | "slider" | "box" | undefined {
		return this.attributes?.mode
	}
}
