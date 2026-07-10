import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { type EntityRef, resolveEntityRef } from "../single/base-handle"
import {
	type LightColorOptions,
	LightEntity,
	type LightState
} from "../single/light"
import { ManagedEntity } from "./base-mixin"

type ManagedLightEntityData = {
	state?: LightState
	brightness?: number
	color_temp_kelvin?: number
	rgb_color?: [number, number, number]
	hs_color?: [number, number]
}

export type OwlManagedLightEntityActionEvent =
	OwlManagedEntityActionEvent<ManagedLightEntityData>
export type OnManagedLightEntityActionReturn =
	OnManagedEntityActionReturn<ManagedLightEntityData>

export function managedLightEntity(
	ref: string | EntityRef | any
): ManagedLight {
	return new ManagedLight(resolveEntityRef(ref))
}

export class ManagedLight extends ManagedEntity<typeof LightEntity>(
	LightEntity
) {
	async setState(state: LightState) {
		await this.setData({ state })
	}

	async setBrightness(brightness: number): Promise<undefined> {
		await this.setData({ brightness })
	}

	async setBrightnessPercent(percent: number): Promise<undefined> {
		const clamped = Math.max(0, Math.min(100, percent))
		const brightness = Math.round((clamped / 100) * 255)
		await this.setData({ state: "on", brightness })
	}

	async setColor(options: LightColorOptions): Promise<undefined> {
		await this.setData({ state: "on", ...options })
	}

	async setColorTemp(kelvin: number): Promise<undefined> {
		await this.setData({ state: "on", color_temp_kelvin: kelvin })
	}
}
