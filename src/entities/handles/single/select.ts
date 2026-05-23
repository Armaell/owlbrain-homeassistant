import type { EntityRef } from "./base-handle"
import { BaseEntityHandle, BaseEntityHandleWithState } from "./base-handle"

export function selectEntity(ref: string | EntityRef | any): SelectEntity {
	if (typeof ref === "string") {
		return new SelectEntity({ entity_id: ref })
	} else if (typeof ref === "object" && "entity_id" in ref) {
		return new SelectEntity(ref)
	} else {
		return new SelectEntity(BaseEntityHandle.fromScriptInstance(ref))
	}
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
