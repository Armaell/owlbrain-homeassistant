import type { EventBus } from "owlbrain-core"
import { Logger, container } from "owlbrain-core"
import { Client } from "./client/client"
import type { ClientConfig } from "./client/types"
import { EntitiesCache } from "./entities/entities-cache"
import { type OwlIntegrationFactory } from "owlbrain-core/integration"
import WebSocket from "ws"
import {
	ManagedRegistry,
	type OwlManagedConfig
} from "./entities/managed-registry"
import type { Actor } from "xstate"
import { createActor } from "xstate"
import { WebsocketConnectionManager } from "./client/ws/connection-manager"
import { websocketStateMachineDefinition } from "./client/ws/connection-manager.state"
import { companionStateMachineDefinition } from "./client/companion/connection-manager.state"
import { CompanionConnectionManager } from "./client/companion/connection-manager"
;(globalThis as any).WebSocket = WebSocket

export interface HomeAssistantIntegrationConfig extends ClientConfig {
	/**
	 * Unique integration name. Change it to a unique value if you wish to use multiple HttpIntegration
	 * @default "homeassistant"
	 */
	name?: string
	/**
	 * List of managed entities and devices to create
	 */
	managed?: OwlManagedConfig
}
type HomeAssistantIntegrationDefaultConfig = Required<
	Pick<HomeAssistantIntegrationConfig, "name">
>
export type HomeAssistantIntegrationResolvedConfig =
	HomeAssistantIntegrationConfig & HomeAssistantIntegrationDefaultConfig

export const DEFAULT_NAMESPACE = "homeassistant" as const

const defaultConfig: HomeAssistantIntegrationDefaultConfig = {
	name: DEFAULT_NAMESPACE
}

/**
 * This integration allow to connect to Home Assistant and react to its events
 */
export const HomeAssistantIntegration =
	(userConfig: HomeAssistantIntegrationConfig): OwlIntegrationFactory =>
	() => {
		const config: HomeAssistantIntegrationResolvedConfig = {
			...defaultConfig,
			...userConfig
		}
		const logger = new Logger([config.name])
		const eventBus = container.resolve<EventBus>(["core", "eventbus"])

		const wsStateMachine = createActor(websocketStateMachineDefinition)
		const companionStateMachine = createActor(companionStateMachineDefinition)

		const client = new Client(wsStateMachine, companionStateMachine)

		const managedRegistry = new ManagedRegistry(
			config.managed,
			client,
			companionStateMachine,
			logger
		)

		const wsConnectionManager = new WebsocketConnectionManager(
			config,
			wsStateMachine,
			eventBus,
			logger
		)
		const companionConnectionManager = new CompanionConnectionManager(
			config,
			client,
			wsStateMachine,
			companionStateMachine,
			logger
		)
		const entitiesCache = new EntitiesCache(wsStateMachine, client)

		container.register([config.name, "client"], client)
		container.register([config.name, "entity", "cache"], entitiesCache)
		container.register([config.name, "entity", "managed"], managedRegistry)

		return {
			name: config.name,

			onStarting: async () => {
				const waitOnState = new Promise<void>((resolve, reject) => {
					const sub = wsStateMachine.subscribe((state) => {
						if (state.matches("ready")) {
							sub.unsubscribe()
							resolve()
						} else if (state.matches("failed")) {
							reject(state.context.error)
						}
					})
				})

				companionStateMachine.start()
				wsStateMachine.start()

				return waitOnState
			},

			onStopping: async () => {
				const waitOnClosed = async (actor: Actor<any>) => {
					actor.send({ type: "CLOSE" })
					return new Promise<void>((resolve) =>
						actor.subscribe((state) => {
							if (state.matches("disconnected")) resolve()
						})
					)
				}

				await waitOnClosed(companionStateMachine)
				await waitOnClosed(wsStateMachine)
			}
		}
	}
