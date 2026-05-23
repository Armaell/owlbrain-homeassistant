import type { OnManagedEntityActionReturn } from "../../../decorators/on-managed-entity-action"
import type { OwlManagedEntityActionEvent } from "../../../types"
import { BaseEntityHandle, type EntityRef } from "../single/base-handle"
import {
	type LightColorOptions,
	LightEntity,
	type LightState
} from "../single/light"
import { ManagedEntity } from "./base-mixin"

type ManagedLightEntityData = {
	state?: LightState
	brightness?: number
	color_temp?: number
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
	if (typeof ref === "string") {
		return new ManagedLight({ entity_id: ref })
	} else if (typeof ref === "object") {
		return new ManagedLight(ref)
	} else {
		return new ManagedLight(BaseEntityHandle.fromScriptInstance(ref))
	}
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
		const brightness = Math.round((percent / 100) * 255)
		await this.setData({ state: "on", brightness })
	}

	async setColor(options: LightColorOptions): Promise<undefined> {
		await this.setData({ state: "on", ...options })
	}

	async setColorTemp(kelvin: number): Promise<undefined> {
		await this.setData({ state: "on", color_temp: kelvin })
	}
}
