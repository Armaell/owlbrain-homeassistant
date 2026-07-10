import { getDomain } from "../../utils"
import type { EntityRef } from "./base-handle"
import { BaseEntityHandle, resolveEntityRef } from "./base-handle"

export function entity(ref: string | EntityRef | any): Entity {
	return new Entity(resolveEntityRef(ref))
}

/** Generic single-entity handle */
export class Entity extends BaseEntityHandle {
	constructor(ref: Omit<EntityRef, "domains">) {
		const entity_id = typeof ref === "string" ? ref : ref.entity_id
		const domain = getDomain(entity_id)
		super({
			...ref,
			domains: [domain]
		})
	}
}
