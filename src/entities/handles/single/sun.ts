import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export type SunState = "below_horizon" | "above_horizon"

export function sunEntity(
	ref: string | EntityRef | any = "sun.sun"
): SunEntity {
	return new SunEntity(resolveEntityRef(ref))
}

export class SunEntity extends BaseEntityHandleWithState<SunState> {
	constructor(ref: Omit<EntityRef, "domains"> = { entity_id: "sun.sun" }) {
		super({
			...ref,
			domains: ["sun"]
		})
	}

	get elevation(): number | undefined {
		return this.attributes?.elevation
	}

	get azimuth(): number | undefined {
		return this.attributes?.azimuth
	}

	get nextRising(): string | undefined {
		return this.attributes?.next_rising
	}

	get nextSetting(): string | undefined {
		return this.attributes?.next_setting
	}

	get nextDawn() {
		return this.attributes?.["next_dawn"]
	}
	get nextDusk() {
		return this.attributes?.["next_dusk"]
	}
	get nextMidnight() {
		return this.attributes?.["next_midnight"]
	}
	get nextNoon() {
		return this.attributes?.["next_noon"]
	}

	private parseTime(value?: string): Date | undefined {
		if (!value) return undefined
		return new Date(value)
	}

	private isSameDay(a: Date, b: Date): boolean {
		return (
			a.getFullYear() === b.getFullYear() &&
			a.getMonth() === b.getMonth() &&
			a.getDate() === b.getDate()
		)
	}

	private isBefore(time?: string): boolean | undefined {
		if (!time) return undefined

		const next = new Date(time)
		const now = new Date()

		if (!this.isSameDay(next, now)) {
			return false
		}

		return now < next
	}

	private isAfter(time?: string): boolean | undefined {
		if (!time) return undefined

		const next = new Date(time)
		const now = new Date()

		if (!this.isSameDay(next, now)) {
			return true
		}

		return now > next
	}

	get isBeforeDawn(): boolean | undefined {
		return this.isBefore(this.nextDawn)
	}

	get isAfterDawn(): boolean | undefined {
		return this.isAfter(this.nextDawn)
	}

	get isBeforeDusk(): boolean | undefined {
		return this.isBefore(this.nextDusk)
	}

	get isAfterDusk(): boolean | undefined {
		return this.isAfter(this.nextDusk)
	}

	get isBeforeSunrise(): boolean | undefined {
		return this.isBefore(this.nextRising)
	}

	get isAfterSunrise(): boolean | undefined {
		return this.isAfter(this.nextRising)
	}

	get isBeforeSunset(): boolean | undefined {
		return this.isBefore(this.nextSetting)
	}

	get isAfterSunset(): boolean | undefined {
		return this.isAfter(this.nextSetting)
	}
}
