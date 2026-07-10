import type { Connection, HaWebSocket } from "home-assistant-js-websocket"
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
	private eventUnsubscribers: Array<() => Promise<void>> = []
	private messageListener: ((ev: MessageEvent) => void) | null = null
	private messageListenerSocket: HaWebSocket | null = null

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
			this.teardownEventSubscriptions()

			for (const [eventType, handler] of Object.entries(
				this.eventsHandlers.eventHandlers
			)) {
				const unsubscribe = await this.connection?.subscribeEvents((ev) => {
					handler(ev).catch((err) => {
						this.logger.error(`Error in handler for ${eventType}`, err)
					})
				}, eventType)

				if (unsubscribe) {
					this.eventUnsubscribers.push(unsubscribe)
				}
			}

			const socket = this.connection?.socket
			if (socket) {
				const messageListener = (ev: MessageEvent) => {
					let msg: unknown
					try {
						msg = JSON.parse(ev.data)
					} catch (error) {
						this.logger.error("Received non-JSON WS message", error)
						return
					}

					if (
						typeof msg !== "object" ||
						msg === null ||
						typeof (msg as { type?: unknown }).type !== "string"
					) {
						return
					}

					void this.eventsHandlers.messageHandlers[
						(msg as { type: string }).type
					]?.(msg)
				}

				socket.addEventListener("message", messageListener)
				this.messageListener = messageListener
				this.messageListenerSocket = socket
			}

			this.wsStateMachine.send({ type: "SUBSCRIBE-DONE" })
		} catch (error) {
			this.wsStateMachine.send({ type: "SUBSCRIBE-FAILED", error })
		}
	}

	private teardownEventSubscriptions() {
		for (const unsubscribe of this.eventUnsubscribers) {
			unsubscribe().catch((err: unknown) => {
				this.logger.error("Error unsubscribing from event", err)
			})
		}
		this.eventUnsubscribers = []

		if (this.messageListener && this.messageListenerSocket) {
			this.messageListenerSocket.removeEventListener(
				"message",
				this.messageListener
			)
		}
		this.messageListener = null
		this.messageListenerSocket = null
	}

	async close() {
		this.teardownEventSubscriptions()

		if (this.connection) {
			this.connection?.close()
			this.connection = null
			this.logger.info("Disconnected from Home Assistant")
		}
		this.wsStateMachine.send({ type: "CLOSED" })
	}
}
