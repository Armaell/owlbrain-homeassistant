import { type ActorRefFrom, assign, setup } from "xstate"
import type { CompanionClient } from "./client"

interface Ctx {
	companionClient: CompanionClient | null
}

type Events =
	| { type: "CHECK" }
	| { type: "AVAILABLE"; companionClient: CompanionClient }
	| { type: "UNAVAILABLE" }
	| { type: "CLOSE" }
	| { type: "CLOSED" }

export const companionStateMachineDefinition = setup({
	types: {
		context: {} as Ctx,
		events: {} as Events
	},

	actions: {
		storeClient: assign({
			companionClient: ({ event }) =>
				event.type === "AVAILABLE" ? event.companionClient : null
		}),

		disposeClient: assign({
			companionClient: () => null
		})
	}
}).createMachine({
	id: "companion",
	initial: "unavailable",

	context: {
		companionClient: null
	},

	states: {
		unavailable: {
			entry: "disposeClient",
			on: {
				CHECK: "checking",
				CLOSE: "disconnected"
			}
		},

		checking: {
			on: {
				AVAILABLE: {
					target: "available",
					actions: "storeClient"
				},
				UNAVAILABLE: "unavailable",
				CLOSE: "disconnecting"
			}
		},

		available: {
			on: {
				UNAVAILABLE: "unavailable",
				CLOSE: "disconnecting"
			}
		},

		disconnecting: { on: { CLOSED: "disconnected" } },

		disconnected: {
			entry: "disposeClient",
			type: "final"
		}
	}
})

export type CompanionStateMachineActor = ActorRefFrom<
	typeof companionStateMachineDefinition
>
