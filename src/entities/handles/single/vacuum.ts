import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export type VacuumState = string

export function vacuumEntity(ref: string | EntityRef | any): VacuumEntity {
	return new VacuumEntity(resolveEntityRef(ref))
}

export class VacuumEntity extends BaseEntityHandleWithState<VacuumState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["vacuum"]
		})
	}

	async start() {
		return this.action("start")
	}

	async stop() {
		return this.action("stop")
	}

	async returnToBase() {
		return this.action("return_to_base")
	}

	async pause() {
		return this.action("pause")
	}
}
