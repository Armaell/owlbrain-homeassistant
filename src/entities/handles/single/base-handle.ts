import { container } from "owlbrain-core"
import type { Client } from "../../../client/client"
import {
	IncorrectEntityDomainError,
	MissingEntityIdInScriptDataError
} from "../../../errors"
import { DEFAULT_NAMESPACE } from "../../../integration"
import type { EntitiesCache } from "../../entities-cache"
import { getDomain } from "../../utils"

export interface EntityRef {
	namespace?: string
	entity_id: string
	domains: string[]
}

export abstract class BaseEntityHandle {
	readonly namespace: string
	readonly domains: string[]
	readonly entity_id: string
	protected client: Client
	protected cache: EntitiesCache

	constructor(ref: EntityRef) {
		this.namespace = ref.namespace ?? DEFAULT_NAMESPACE
		this.entity_id = ref.entity_id
		this.domains = ref.domains

		if (!ref.domains.some((domain) => this.entity_id.startsWith(domain))) {
			throw new IncorrectEntityDomainError({
				namespace: [this.namespace],
				entity_id: this.entity_id,
				expectedDomains: ref.domains
			})
		}

		this.client = container.resolve<Client>([this.namespace, "client"])

		this.cache = container.resolve([this.namespace, "entity", "cache"])
	}

	static fromScriptInstance(scriptInstance: any) {
		const scriptData = scriptInstance["scriptData"]
		const namespace = scriptData?.["namespace"] ?? DEFAULT_NAMESPACE
		const scriptEntityId = scriptData?.["entity_id"]

		if (typeof scriptEntityId === "string") {
			return {
				namespace,
				entity_id: scriptEntityId
			}
		}

		if (Array.isArray(scriptEntityId) && scriptEntityId.length === 1) {
			return {
				namespace,
				entity_id: scriptEntityId[0]
			}
		}

		throw new MissingEntityIdInScriptDataError({ namespace: [namespace] })
	}

	get status() {
		return this.cache.get(this.entity_id)
	}

	async action<T extends Record<string, any>>(service: string, data?: T) {
		return this.client.hass?.action({
			domain: getDomain(this.entity_id),
			service,
			data,
			target: {
				entity_id: this.entity_id
			}
		})
	}

	get attributes() {
		return this.status?.attributes
	}

	get labels() {
		return this.status?.labels
	}
}

export function resolveEntityRef(
	ref: string | EntityRef | any
): Omit<EntityRef, "domains"> {
	if (typeof ref === "string") {
		return { entity_id: ref }
	}
	if (typeof ref === "object" && ref !== null && "entity_id" in ref) {
		return ref
	}
	return BaseEntityHandle.fromScriptInstance(ref)
}

export abstract class BaseEntityHandleWithState<
	STATE
> extends BaseEntityHandle {
	get state(): STATE | undefined {
		const state = this.status
		return state?.state as STATE | undefined
	}

	is(stateValue: STATE): boolean {
		const state = this.state
		return state === stateValue
	}
}
