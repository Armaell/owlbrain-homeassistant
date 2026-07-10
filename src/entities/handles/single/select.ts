import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export function selectEntity(ref: string | EntityRef | any): SelectEntity {
	return new SelectEntity(resolveEntityRef(ref))
}
export type SelectState = string

export class SelectEntity extends BaseEntityHandleWithState<SelectState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["select", "input_select"]
		})
	}

	get options(): string[] {
		return this.attributes?.options
	}
}
