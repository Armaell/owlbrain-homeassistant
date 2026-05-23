import { type ActorRefFrom, assign, setup } from "xstate"
import type { HomeAssistantClient } from "./client"
import type { Connection } from "home-assistant-js-websocket"

interface Ctx {
	hassClient: HomeAssistantClient | null
	connection: Connection | null
	error: unknown | null
}

type Events =
	| { type: "READY"; hassClient: HomeAssistantClient; connection: Connection }
	| { type: "FAILED"; error: unknown | null }
	| { type: "DROPPED" }
	| { type: "CLOSE" }
	| { type: "CLOSED" }
	| { type: "SUBSCRIBE-DONE" }
	| { type: "SUBSCRIBE-FAILED"; error: unknown | null }
	| { type: "ENTITIES-CACHE-POPULATE-DONE" }
	| { type: "ENTITIES-CACHE-POPULATE-FAILED"; error: unknown | null }

export const websocketStateMachineDefinition = setup({
	types: {
		context: {} as Ctx,
		events: {} as Events
	},

	actions: {
		storeClient: assign({
			hassClient: ({ event }) =>
				"hassClient" in event ? event.hassClient : null,
			connection: ({ event }) =>
				"connection" in event ? event.connection : null
		}),

		disposeClient: assign({
			hassClient: () => null,
			connection: () => null
		}),

		storeError: assign({
			error: ({ event }) => ("error" in event ? event.error : null)
		})
	}
}).createMachine({
	id: "ws",
	initial: "connection",

	context: {
		hassClient: null,
		connection: null,
		error: null
	},

	states: {
		connection: {
			on: {
				READY: { target: "initializing", actions: "storeClient" },
				FAILED: "failed",
				DROPPED: "failed",
				CLOSE: "disconnecting"
			}
		},
		reconnection: {
			on: {
				READY: { target: "initializing", actions: "storeClient" },
				FAILED: "retrying",
				DROPPED: "retrying",
				CLOSE: "disconnecting"
			}
		},
		retrying: {
			after: {
				5000: "reconnection"
			},
			on: {
				READY: { target: "initializing", actions: "storeClient" },
				CLOSE: "disconnecting"
			}
		},
		initializing: {
			type: "parallel",
			states: {
				subscribe: {
					initial: "subscribing",
					states: {
						subscribing: {
							on: {
								"SUBSCRIBE-DONE": "done",
								"SUBSCRIBE-FAILED": { actions: "storeError", target: "failed" }
							}
						},
						done: { type: "final" },
						failed: { type: "final" }
					}
				},

				entitiesCache: {
					initial: "populate",
					states: {
						populate: {
							on: {
								"ENTITIES-CACHE-POPULATE-DONE": "done",
								"ENTITIES-CACHE-POPULATE-FAILED": {
									actions: "storeError",
									target: "failed"
								}
							}
						},
						done: { type: "final" },
						failed: { type: "final" }
					}
				}
			},
			onDone: "ready",
			on: {
				"SUBSCRIBE-FAILED": "failed",
				"ENTITIES-CACHE-POPULATE-FAILED": "failed",
				"DROPPED": "failed",
				"CLOSE": "disconnecting"
			}
		},
		ready: { on: { DROPPED: "reconnection", CLOSE: "disconnecting" } },
		failed: {
			entry: ["disposeClient", "storeError"],
			on: {
				CLOSE: "disconnected"
			}
		},
		disconnecting: { on: { CLOSED: "disconnected" } },
		disconnected: {
			entry: "disposeClient",
			type: "final"
		}
	}
})

export type WebsocketStateMachineActor = ActorRefFrom<
	typeof websocketStateMachineDefinition
>
