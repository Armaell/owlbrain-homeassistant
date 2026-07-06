import { type EntityTarget, isEntityTarget } from "../../types"
import { alarmControlPanelEntity } from "../single/alarm-control-panel"
import { BaseEntitiesHandle, type EntitiesRef } from "./base-handle"

export function alarmControlPanelEntities(
	ref: EntityTarget | any
): AlarmControlPanelEntities {
	if (isEntityTarget(ref)) {
		return new AlarmControlPanelEntities(ref)
	} else {
		return new AlarmControlPanelEntities(
			BaseEntitiesHandle.fromScriptInstance(ref)
		)
	}
}

export class AlarmControlPanelEntities extends BaseEntitiesHandle {
	constructor(ref: EntitiesRef) {
		super(ref)
	}

	get entities() {
		return this.cache
			.resolveTarget(this.target)
			.map((e) => alarmControlPanelEntity({ entity_id: e.entity_id }))
	}

	armHome(options?: Record<string, any>) {
		return this.action("alarm_control_panel", "alarm_arm_home", options)
	}

	armAway(options?: Record<string, any>) {
		return this.action("alarm_control_panel", "alarm_arm_away", options)
	}

	armNight(options?: Record<string, any>) {
		return this.action("alarm_control_panel", "alarm_arm_night", options)
	}

	armVacation(options?: Record<string, any>) {
		return this.action("alarm_control_panel", "alarm_arm_vacation", options)
	}

	armCustomBypass(options?: Record<string, any>) {
		return this.action(
			"alarm_control_panel",
			"alarm_arm_custom_bypass",
			options
		)
	}

	disarm(options?: Record<string, any>) {
		return this.action("alarm_control_panel", "alarm_disarm", options)
	}

	trigger(options?: Record<string, any>) {
		return this.action("alarm_control_panel", "alarm_trigger", options)
	}
}
