import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export interface ClimateSetTemperatureOptions {
	temperature?: number
	target_temp_high?: number
	target_temp_low?: number
	hvac_mode?: string
}

export type ClimateState = string

export function climateEntity(ref: string | EntityRef | any): ClimateEntity {
	return new ClimateEntity(resolveEntityRef(ref))
}
export class ClimateEntity extends BaseEntityHandleWithState<ClimateState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["climate"]
		})
	}

	async setTemperature(options: ClimateSetTemperatureOptions) {
		return this.action("set_temperature", options)
	}

	async setHvacMode(mode: string) {
		return this.action("set_hvac_mode", { hvac_mode: mode })
	}

	get currentTemperature(): number | undefined {
		return this.attributes?.current_temperature
	}

	get targetTemperature(): number | undefined {
		return this.attributes?.temperature
	}

	get hvacMode(): string | undefined {
		return this.state
	}

	get hvacModes(): string[] | undefined {
		return this.attributes?.hvac_modes
	}
}
