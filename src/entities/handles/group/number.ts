import { type EntityTarget, isEntityTarget } from "../../types"
import { type NumberState, numberEntity } from "../single/number"
import { BaseEntitiesHandle, type EntitiesRef } from "./base-handle"

export function numberEntities(ref: EntityTarget | any): NumberEntities {
	if (isEntityTarget(ref)) {
		return new NumberEntities(ref)
	} else {
		return new NumberEntities(BaseEntitiesHandle.fromScriptInstance(ref))
	}
}

export class NumberEntities extends BaseEntitiesHandle<NumberState> {
	constructor(ref: EntitiesRef) {
		super(ref)
	}

	get entities() {
		return this.cache
			.resolveTarget(this.target)
			.map((e) => numberEntity({ entity_id: e.entity_id }))
	}

	open() {
		return this.action("cover", "open_cover")
	}

	close() {
		return this.action("cover", "close_cover")
	}

	stop() {
		return this.action("cover", "stop_cover")
	}

	setPosition(percent: number) {
		return this.action("cover", "set_cover_position", { position: percent })
	}

	positions() {
		return this.getAttributesNamed("current_position")
	}
}
