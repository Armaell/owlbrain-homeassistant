import { type EntityTarget, isEntityTarget } from "../../types"
import { type SelectState, selectEntity } from "../single/select"
import { BaseEntitiesHandle, type EntitiesRef } from "./base-handle"

export function selectEntities(ref: EntityTarget | any): SelectEntities {
	if (isEntityTarget(ref)) {
		return new SelectEntities(ref)
	} else {
		return new SelectEntities(BaseEntitiesHandle.fromScriptInstance(ref))
	}
}

export class SelectEntities extends BaseEntitiesHandle<SelectState> {
	constructor(ref: EntitiesRef) {
		super(ref)
	}

	get entities() {
		return this.cache
			.resolveTarget(this.target)
			.map((e) => selectEntity({ entity_id: e.entity_id }))
	}

	options() {
		return this.getAttributesNamed("options")
	}
}
