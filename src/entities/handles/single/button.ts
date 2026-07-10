import type { EntityRef } from "./base-handle"
import { BaseEntityHandle, resolveEntityRef } from "./base-handle"

export function buttonEntity(ref: string | EntityRef | any): ButtonEntity {
	return new ButtonEntity(resolveEntityRef(ref))
}

export class ButtonEntity extends BaseEntityHandle {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["button"]
		})
	}

	async press() {
		return this.action("press")
	}
}
