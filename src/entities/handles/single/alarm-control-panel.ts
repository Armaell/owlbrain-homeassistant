import type { EntityRef } from "./base-handle"
import { BaseEntityHandle, BaseEntityHandleWithState } from "./base-handle"

export type AlarmControlPanelState =
	| "disarmed"
	| "armed_home"
	| "armed_away"
	| "armed_night"
	| "armed_vacation"
	| "armed_custom_bypass"
	| "arming"
	| "pending"
	| "triggered"
	| "disarming"
	| "unknown"
	| "unavailable"

export function alarmControlPanelEntity(
	ref: string | EntityRef | any
): AlarmControlPanelEntity {
	if (typeof ref === "string") {
		return new AlarmControlPanelEntity({ entity_id: ref })
	} else if (typeof ref === "object" && "entity_id" in ref) {
		return new AlarmControlPanelEntity(ref)
	} else {
		return new AlarmControlPanelEntity(BaseEntityHandle.fromScriptInstance(ref))
	}
}

export class AlarmControlPanelEntity extends BaseEntityHandleWithState<AlarmControlPanelState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["alarm_control_panel"]
		})
	}

	get isArmed(): boolean {
		return this.state?.startsWith("armed_") ?? false
	}

	armHome(options?: Record<string, any>) {
		return this.action("alarm_arm_home", options)
	}

	armAway(options?: Record<string, any>) {
		return this.action("alarm_arm_away", options)
	}

	armNight(options?: Record<string, any>) {
		return this.action("alarm_arm_night", options)
	}

	armVacation(options?: Record<string, any>) {
		return this.action("alarm_arm_vacation", options)
	}

	armCustomBypass(options?: Record<string, any>) {
		return this.action("alarm_arm_custom_bypass", options)
	}

	disarm(options?: Record<string, any>) {
		return this.action("alarm_disarm", options)
	}

	trigger(options?: Record<string, any>) {
		return this.action("alarm_trigger", options)
	}
}
