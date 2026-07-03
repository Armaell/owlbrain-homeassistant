import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createActor } from "xstate"
import { type Connection, createConnection } from "home-assistant-js-websocket"

import type { EventBus, Logger } from "owlbrain-core"
import type { HomeAssistantIntegrationResolvedConfig } from "../../integration"

import { WebsocketConnectionManager } from "./connection-manager"
import { websocketStateMachineDefinition } from "./connection-manager.state"
import { WebsocketEventsHandler } from "../websocket-events-handler"

let fakeConnRef: any = null

vi.mock("home-assistant-js-websocket", () => ({
	createLongLivedTokenAuth: vi.fn(() => ({})),
	createConnection: vi.fn(async () => fakeConnRef)
}))

vi.mock("../websocket-events-handler", () => {
	class MockHandler {
		eventHandlers = {
			state_changed: vi.fn(async () => {}),
			call_service: vi.fn(async () => {})
		}

		messageHandlers = {
			custom_msg: vi.fn(async () => {})
		}
	}

	return { WebsocketEventsHandler: vi.fn(MockHandler) }
})

function makeFakeConnection() {
	const listeners: Record<string, Function[]> = {
		ready: [],
		disconnected: [],
		message: []
	}

	const socket = {
		addEventListener: (type: string, cb: any) => listeners[type].push(cb),
		removeEventListener: (type: string, cb: any) => {
			listeners[type] = listeners[type].filter((l) => l !== cb)
		}
	}

	const conn: Partial<Connection> = {
		socket: socket as any,
		close: vi.fn(() => listeners.disconnected.forEach((cb) => cb())),
		addEventListener: (type: string, cb: any) => listeners[type].push(cb),
		subscribeEvents: vi.fn(async () => () => Promise.resolve())
	}

	return {
		conn: conn as Connection,
		trigger: {
			ready: () => listeners.ready.forEach((cb) => cb()),
			disconnected: () => listeners.disconnected.forEach((cb) => cb()),
			message: (msg: any) =>
				listeners.message.forEach((cb) => cb({ data: JSON.stringify(msg) }))
		}
	}
}

function useNewFakeConnection() {
	const next = makeFakeConnection()
	fakeConnRef = next.conn
	return next
}

const fakeLogger: Logger = {
	info: vi.fn(),
	warn: vi.fn(),
	error: vi.fn(),
	child: () => fakeLogger
} as any

const fakeEventBus: EventBus = {
	emit: vi.fn(),
	on: vi.fn()
} as any

const fakeConfig: HomeAssistantIntegrationResolvedConfig = {
	baseUrl: "http://fake-ha",
	token: "abc",
	integrationName: "hass"
} as any

async function completeInitialization(actor: any) {
	actor.send({ type: "SUBSCRIBE-DONE" })
	actor.send({ type: "ENTITIES-CACHE-POPULATE-DONE" })
	await Promise.resolve()
}

function expectState(actor: any, expected: any) {
	expect(actor.getSnapshot().matches(expected)).toBe(true)
}

describe("WebsocketConnectionManager", () => {
	let fakeConn: ReturnType<typeof makeFakeConnection>
	let manager: WebsocketConnectionManager
	let actor: ReturnType<typeof createActor>

	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	beforeEach(() => {
		fakeConn = makeFakeConnection()
		fakeConnRef = fakeConn.conn

		actor = createActor(websocketStateMachineDefinition)

		manager = new WebsocketConnectionManager(
			fakeConfig,
			actor,
			fakeEventBus,
			fakeLogger
		)
	})

	it("nominal: connects → initializes → subscribes → ready", async () => {
		actor.start()

		expectState(actor, "connection")

		fakeConn.trigger.ready()
		await Promise.resolve()

		expectState(actor, {
			initializing: { subscribe: "subscribing" }
		})

		// Allow subscription setup to run
		await Promise.resolve()

		const handlerInstance = (WebsocketEventsHandler as any).mock.results[0]
			.value

		const eventTypes = Object.keys(handlerInstance.eventHandlers)

		expect(fakeConn.conn.subscribeEvents).toHaveBeenCalledTimes(
			eventTypes.length
		)

		for (const type of eventTypes) {
			expect(fakeConn.conn.subscribeEvents).toHaveBeenCalledWith(
				expect.any(Function),
				type
			)
		}

		expectState(actor, {
			initializing: { entitiesCache: "populate" }
		})

		await completeInitialization(actor)

		expectState(actor, "ready")
	})

	it("fails if initial authentication fails", async () => {
		;(createConnection as any).mockRejectedValueOnce(new Error("auth failed"))

		actor.start()
		await Promise.resolve()

		expectState(actor, "failed")
		expect(actor.getSnapshot().context.error).toBeInstanceOf(Error)
	})

	it("disconnects cleanly when CLOSE is sent", async () => {
		actor.start()

		fakeConn.trigger.ready()
		await Promise.resolve()

		await completeInitialization(actor)

		expectState(actor, "ready")

		actor.send({ type: "CLOSE" })
		expect(fakeConn.conn.close).toHaveBeenCalled()

		fakeConn.trigger.disconnected()
		await Promise.resolve()

		expectState(actor, "disconnected")
	})

	it("cleanly reconnects after a connection drop", async () => {
		actor.start()

		fakeConn.trigger.ready()
		await Promise.resolve()
		await completeInitialization(actor)

		expectState(actor, "ready")

		// Drop connection
		fakeConn.trigger.disconnected()
		await Promise.resolve()

		// New connection
		const newConn = useNewFakeConnection()
		newConn.trigger.ready()
		await Promise.resolve()

		expectState(actor, {
			initializing: { subscribe: "subscribing" }
		})

		await completeInitialization(actor)

		expectState(actor, "ready")
	})
})
