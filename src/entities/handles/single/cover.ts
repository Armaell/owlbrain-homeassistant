import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export function coverEntity(ref: string | EntityRef | any): CoverEntity {
	return new CoverEntity(resolveEntityRef(ref))
}

export type CoverState = "open" | "closed" | "opening" | "closing"

export class CoverEntity extends BaseEntityHandleWithState<CoverState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["cover"]
		})
	}

	async open() {
		return this.action("open_cover")
	}

	async close() {
		return this.action("close_cover")
	}

	async stop() {
		return this.action("stop_cover")
	}

	async setPosition(percent: number) {
		return this.action("set_cover_position", { position: percent })
	}

	get position(): number | undefined {
		return this.attributes?.current_position
	}

	get supportedFeatures() {
		return this.attributes?.supported_features
	}
}
