import { container } from "owlbrain-core"
import { buildScriptDecorator } from "owlbrain-core/integration"
import z from "zod"
import type { ManagedRegistry } from "../entities/managed-registry"
import { DEFAULT_NAMESPACE } from "../integration"
import { MissingScriptParameterError } from "../errors"
import {
	CompanionUpsertDeviceSchema,
	CompanionUpsertEntitySchema
} from "../client/companion/types"

const InjectableAsSchema = z
	.array(z.string())
	.min(1)
	.refine((arr): arr is ["script", ...string[]] => arr[0] === "script", {
		message: 'First element must be "script"'
	})

export const ManagedEntityDecoratorConfigSchema = z
	.object({
		entity: CompanionUpsertEntitySchema,
		device: CompanionUpsertDeviceSchema,

		namespace: z.string(),
		name: z.string(),
		injectableAs: InjectableAsSchema
	})
	.partial()
	.optional()

export type ManagedEntityDecoratorConfig = z.infer<
	typeof ManagedEntityDecoratorConfigSchema
>

/**
 * This share behaviour with {@link EntityScript} with the addition of:
 *
 * The described entity is created inside Home Assistant and then managed by your owlbrain script
 *
 * @warning Requires owlbrain-homeassistant-companion
 */
export const ManagedEntityScript = buildScriptDecorator(
	async (scriptData: ManagedEntityDecoratorConfig) => {
		const managedRegistry = container.resolve<ManagedRegistry>([
			scriptData?.namespace ?? DEFAULT_NAMESPACE,
			"entity",
			"managed"
		])

		if (!scriptData?.entity)
			throw new MissingScriptParameterError({
				namespace: [
					scriptData?.namespace ?? DEFAULT_NAMESPACE,
					"ManagedEntityScript"
				],
				parameter: "entity"
			})

		managedRegistry.addEntity(scriptData.entity)
		if (scriptData?.device) managedRegistry.addDevice(scriptData.device)

		return {
			scriptData: {
				...scriptData,
				// mirror @EntityScript
				entity_id: scriptData.entity.entity_id
			}
		}
	}
)
