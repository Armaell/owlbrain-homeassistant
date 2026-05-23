import { buildEventDecorator } from "owlbrain-core/integration"
import type { OwlManagedEntityActionEvent } from "../types"
import { DEFAULT_NAMESPACE } from "../integration"
import { EntityDecoratorConfigSchema } from "./entity-script"
import { container } from "owlbrain-core"
import type { EntitiesCache } from "../entities/entities-cache"
import type { EntityTarget } from "../entities/types"
import type { Client } from "../client/client"

export interface OnManagedEntityActionConfig extends EntityTarget {
	action?: string
}
export type OnManagedEntityActionReturn<TData = Record<string, any>> =
	| TData
	| undefined

/**
 * Decorator that runs a method whenever a matching managed entity action is triggered.
 *
 * You can return a json object to update the entity state and attributes
 *
 * @example
 * ```ts
 * // Trigger when the virtual light is turned on
 * @OnStateChange({ entity_id: "light.virtual", action: "turn_on" })
 * async handleLightOn(event) {
 *   logger.info("Light", event.data.entity_id, "triggered", event.data.action)
 *   return { state: "on" }
 * }
 * ```
 */
export const OnManagedEntityAction = buildEventDecorator(
	async (
		method: (
			event: OwlManagedEntityActionEvent
		) => Promise<OnManagedEntityActionReturn>,
		scriptData: unknown,
		eventConfig: OnManagedEntityActionConfig
	) => {
		const scriptConfig =
			EntityDecoratorConfigSchema.safeParse(scriptData).data ?? {}

		const eventNamespace = scriptConfig?.namespace ?? DEFAULT_NAMESPACE
		const entitiesCache = container.resolve<EntitiesCache>([
			eventNamespace,
			"entity",
			"cache"
		])
		const client = container.resolve<Client>([eventNamespace, "client"])

		return {
			method: async (
				event: OwlManagedEntityActionEvent
			): Promise<OnManagedEntityActionReturn> => {
				const returned = await method(event)
				if (returned) {
					await client.companion?.updateEntity({
						entity_id: event.data.entity_id,
						...returned
					})
				}
				return returned
			},
			eventFilter: (event: OwlManagedEntityActionEvent) => {
				if (
					!entitiesCache.matchesTarget(event.data.entity_id, {
						...scriptConfig,
						...eventConfig
					})
				)
					return false
				if (eventConfig.action && eventConfig.action != event.data.action)
					return false
				return true
			},
			eventNamespace,
			eventName: "managed_entity_action",
			scriptData
		}
	}
)
