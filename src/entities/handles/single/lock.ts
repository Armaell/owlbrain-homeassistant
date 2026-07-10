import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export type LockState = "locked" | "unlocked" | "unknown" | "unavailable"

export function lockEntity(ref: string | EntityRef | any): LockEntity {
	return new LockEntity(resolveEntityRef(ref))
}

export class LockEntity extends BaseEntityHandleWithState<LockState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["lock"]
		})
	}

	async lock() {
		return this.action("lock")
	}

	async unlock() {
		return this.action("unlock")
	}
}
