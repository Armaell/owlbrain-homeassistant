import type { Connection } from "home-assistant-js-websocket"
import type { Client } from "../client"
import type { WebsocketStateMachineActor } from "../ws/connection-manager.state"
import { CompanionClient } from "./client"
import type { CompanionStateMachineActor } from "./connection-manager.state"
import type { HomeAssistantIntegrationResolvedConfig } from "../../integration"
import {
	CompanionNotAvailableError,
	CompanionVersionNotCompatibleError
} from "../../errors"
import type { Logger } from "owlbrain-core"
import { retryWithExponentialBackoff } from "../../utils"

export class CompanionConnectionManager {
	private connection: Connection | null = null
	private logger: Logger

	private COMPATIBLE_COMPANION_VERSION = 1

	constructor(
		private config: HomeAssistantIntegrationResolvedConfig,
		private client: Client,
		wsStateMachine: WebsocketStateMachineActor,
		private companionState: CompanionStateMachineActor,
		logger: Logger
	) {
		this.logger = logger.child(["client", "companion", "manager"])

		wsStateMachine.subscribe((state) => {
			if (
				state.matches("connection") ||
				state.matches("failed") ||
				state.matches("disconnected") ||
				state.matches("retrying") ||
				state.matches("reconnection")
			) {
				companionState.send({ type: "UNAVAILABLE" })
			}
			if (
				state.matches({
					initializing: { subscribe: "subscribing", entitiesCache: "populate" }
				})
			) {
				this.connection = state.context.connection
				companionState.send({ type: "CHECK" })
			}
		})

		companionState.subscribe((state) => {
			if (state.matches("checking") && this.connection) {
				const companionClient = new CompanionClient(config, this.connection)
				void this.checkingAvailability(companionClient).catch((e) =>
					this.logger.error("Unexpected error while checking companion", e)
				)
			}
			if (state.matches("disconnecting")) {
				void this.close().catch((e) =>
					this.logger.error(
						"Unexpected error while closing companion client",
						e
					)
				)
			}
		})
	}

	private async checkingAvailability(companionClient: CompanionClient) {
		await retryWithExponentialBackoff(
			async () => {
				try {
					const companion = await companionClient.version()

					if (companion.version !== this.COMPATIBLE_COMPANION_VERSION)
						throw new CompanionVersionNotCompatibleError({
							target: this.COMPATIBLE_COMPANION_VERSION,
							current: companion.version,
							namespace: this.logger.namespace
						})

					await companionClient.subscribe()
					this.companionState.send({
						type: "AVAILABLE",
						companionClient
					})
				} catch (e) {
					if (e instanceof CompanionNotAvailableError) {
						return
					} else if (e instanceof CompanionVersionNotCompatibleError) {
						this.logger.error(
							"Companion version is not compatible, disabling companion features until Home Assistant reconnects",
							e
						)
						this.companionState.send({ type: "UNAVAILABLE" })
					} else {
						this.logger.error("Error while checking companion presence", e)
						this.companionState.send({ type: "UNAVAILABLE" })
					}
				}
			},
			{
				initialDelay: 1_000,
				maxDelay: 600_000,
				shouldContinue: () =>
					this.companionState.getSnapshot().matches("checking")
			}
		)
	}

	private async close() {
		const companionClient =
			this.companionState.getSnapshot().context.companionClient

		if (companionClient) {
			try {
				await companionClient.unsubscribe()
			} catch (e) {
				this.logger.error("Error while unsubscribing companion client", e)
			}
		}

		this.companionState.send({ type: "CLOSED" })
	}
}
