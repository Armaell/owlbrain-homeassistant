// person-handle.ts
import type { EntityRef } from "./base-handle"
import { BaseEntityHandleWithState, resolveEntityRef } from "./base-handle"

export type PersonState = string

export function personEntity(ref: string | EntityRef | any): PersonEntity {
	return new PersonEntity(resolveEntityRef(ref))
}

export class PersonEntity extends BaseEntityHandleWithState<PersonState> {
	constructor(ref: Omit<EntityRef, "domains">) {
		super({
			...ref,
			domains: ["person"]
		})
	}

	get latitude(): number | undefined {
		return this.attributes?.latitude
	}

	get longitude(): number | undefined {
		return this.attributes?.longitude
	}

	/**
	 * GPS accuracy in meters
	 */
	get gpsAccuracy(): number | undefined {
		return this.attributes?.gps_accuracy
	}

	get source(): string | undefined {
		return this.attributes?.source
	}
}
