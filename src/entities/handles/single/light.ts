import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export interface LightColorOptions {
	rgb?: [number, number, number]
	rgbw?: [number, number, number, number]
	rgbww?: [number, number, number, number, number]
	color_temp?: number
	color_temp_kelvin?: number
	hs_color?: [number, number]
}

export interface LightEffectOptions {
	effect?: string
}

export interface LightTurnOnOptions
	extends LightColorOptions, LightEffectOptions {
	brightness?: number
	transition?: number
}

export interface LightTurnOffOptions {
	brightness?: number
	transition?: number
}

export type LightState = "on" | "off" | "unknown" | "unavailable"

export function lightEntity(ref: string | EntityRef | any): LightEntity {
	return new LightEntity(resolveEntityRef(ref))
}

export class LightEntity extends BaseEntityHandleWithState<LightState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["light"]
		})
	}

	get isOn(): boolean {
		return this.state === "on"
	}

	get isOff(): boolean {
		return this.state === "off"
	}

	get brightness(): number | undefined {
		return this.attributes?.brightness
	}

	turnOn(options?: LightTurnOnOptions) {
		return this.action("turn_on", options)
	}

	turnOff(options?: LightTurnOffOptions) {
		return this.action("turn_off", options)
	}

	toggle() {
		return this.action("toggle")
	}

	setBrightness(brightness: number) {
		return this.turnOn({ brightness })
	}

	setBrightnessPercent(percent: number) {
		const clamped = Math.max(0, Math.min(100, percent))
		const brightness = Math.round((clamped / 100) * 255)
		return this.turnOn({ brightness })
	}

	setColor(options: LightColorOptions) {
		return this.turnOn(options)
	}

	setColorTemp(kelvin: number) {
		return this.turnOn({ color_temp_kelvin: kelvin })
	}

	setEffect(effect: string) {
		return this.turnOn({ effect })
	}
}
