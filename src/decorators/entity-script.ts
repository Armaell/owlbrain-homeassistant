import { buildScriptDecorator } from "owlbrain-core/integration"
import z from "zod"

const InjectableAsSchema = z
	.array(z.string())
	.min(1)
	.refine((arr): arr is ["script", ...string[]] => arr[0] === "script", {
		message: 'First element must be "script"'
	})

export const EntityDecoratorConfigSchema = z
	.object({
		area_id: z.union([z.string(), z.array(z.string())]),
		device_id: z.union([z.string(), z.array(z.string())]),
		entity_id: z.union([z.string(), z.array(z.string())]),
		label_id: z.union([z.string(), z.array(z.string())]),

		namespace: z.string(),
		name: z.string(),
		injectableAs: InjectableAsSchema
	})
	.partial()
	.optional()

export type EntityDecoratorConfig = z.infer<typeof EntityDecoratorConfigSchema>

/**
 * The decorated class will be instantiated as owlbrain startup
 * and all event decorators will be wired to the event bus
 *
 * This also provide a shortcut for event and entities handler.
 * - event handlers will listen to EntityScript target by default
 * - entities handlers accepts `this` as entity target
 *
 * @example
 * ```ts
 * // We create two instances of LightsAutomation, each one for a different light entity
 *	@EntityScript({ entity_id: "light.kitchen" })
 *	@EntityScript({ entity_id: "light.bedroom" })
 *	export class LightsAutomation {
 *
 *  private light = lightEntity(this) // the entity handler will point to either "light.kitchen" or "light.bedroom" depending of the instance
 *
 *	// the event handler listen to "light.kitchen" or "light.bedroom" depending of the instance
 *	@OnStateChange({ to: "on" })
 *		async onTurningOn(event: OwlEntityUpdatedEvent) { ... }
 *	}
 *	```
 */
export const EntityScript = buildScriptDecorator(
	async (scriptData: EntityDecoratorConfig) => {
		return {
			scriptData
		}
	}
)
