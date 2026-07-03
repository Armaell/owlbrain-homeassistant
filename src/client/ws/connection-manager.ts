import type { Connection } from "home-assistant-js-websocket"
import {
	createConnection,
	createLongLivedTokenAuth
} from "home-assistant-js-websocket"
import type { EventBus, Logger } from "owlbrain-core"
import type { HomeAssistantIntegrationResolvedConfig } from "../../integration"
import { WebsocketEventsHandler } from "../websocket-events-handler"
import type { WebsocketStateMachineActor } from "./connection-manager.state"
import { HomeAssistantClient } from "./client"

export class WebsocketConnectionManager {
	private connection: Connection | null = null
	private readonly logger: Logger
	private eventsHandlers: WebsocketEventsHandler

	constructor(
		private config: HomeAssistantIntegrationResolvedConfig,
		private wsStateMachine: WebsocketStateMachineActor,
		eventBus: EventBus,
		logger: Logger
	) {
		this.logger = logger.child(["websocket"])
		this.eventsHandlers = new WebsocketEventsHandler(
			this.config,
			eventBus,
			this.logger
		)

		wsStateMachine.subscribe((state) => {
			if (state.matches("connection") || state.matches("reconnection")) {
				void this.connectToHass()
			}

			if (
				state.matches({
					initializing: { subscribe: "subscribing", entitiesCache: "populate" }
				})
			) {
				void this.setupEventSubscriptions()
			}

			if (state.matches("disconnecting")) {
				void this.close()
			}
		})
	}

	private async connectToHass() {
		try {
			if (this.connection) {
				this.connection.close()
			}

			const auth = createLongLivedTokenAuth(
				this.config.baseUrl,
				this.config.token
			)

			const connection = await createConnection({ auth })
			this.connection = connection
			const hassClient = new HomeAssistantClient(connection)

			connection.addEventListener("ready", () => {
				if (this.connection !== connection) {
					return
				}

				this.logger.info("Reconnected to Home Assistant")
				this.wsStateMachine.send({
					type: "READY",
					hassClient,
					connection
				})
			})

			connection.addEventListener("disconnected", () => {
				if (this.connection !== connection) {
					return
				}

				this.logger.warn("Connection to Home Assistant lost")
				this.wsStateMachine.send({ type: "DROPPED" })
			})

			this.logger.info("Connected to Home Assistant")
			this.wsStateMachine.send({
				type: "READY",
				hassClient,
				connection
			})
		} catch (error) {
			this.wsStateMachine.send({ type: "FAILED", error })
		}
	}

	private async setupEventSubscriptions() {
		try {
			for (const [eventType, handler] of Object.entries(
				this.eventsHandlers.eventHandlers
			)) {
				await this.connection?.subscribeEvents((ev) => {
					handler(ev).catch((err) => {
						this.logger.error(`Error in handler for ${eventType}`, err)
					})
				}, eventType)
			}

			this.connection?.socket?.addEventListener("message", (ev) => {
				const msg = JSON.parse(ev.data)

				void this.eventsHandlers.messageHandlers[msg.type]?.(msg)
			})
			this.wsStateMachine.send({ type: "SUBSCRIBE-DONE" })
		} catch (error) {
			this.wsStateMachine.send({ type: "SUBSCRIBE-FAILED", error })
		}
	}

	async close() {
		if (this.connection) {
			this.connection?.close()
			this.connection = null
			this.logger.info("Disconnected from Home Assistant")
		}
		this.wsStateMachine.send({ type: "CLOSED" })
	}
}
