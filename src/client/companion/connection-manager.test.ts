import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createActor } from "xstate"
import type { Connection } from "home-assistant-js-websocket"

import type { Logger } from "owlbrain-core"
import type { HomeAssistantIntegrationResolvedConfig } from "../../integration"

import { CompanionConnectionManager } from "./connection-manager"
import { companionStateMachineDefinition } from "./connection-manager.state"
import { websocketStateMachineDefinition } from "../ws/connection-manager.state"

import {
	CompanionNotAvailableError,
	CompanionVersionNotCompatibleError
} from "../../errors"

const versionMock = vi.fn()
const subscribeMock = vi.fn()
const unsubscribeMock = vi.fn()

vi.mock("./client", () => {
	class MockCompanionClient {
		version = versionMock
		subscribe = subscribeMock
		unsubscribe = unsubscribeMock

		constructor(_: any, __: any) {}
	}

	return {
		CompanionClient: MockCompanionClient
	}
})

vi.mock("../../utils", () => ({
	retryWithExponentialBackoff: vi.fn(
		async (
			fn: () => Promise<void>,
			opts?: { shouldContinue?: () => boolean }
		) => {
			if (!opts?.shouldContinue || opts.shouldContinue()) {
				await fn()
			}
		}
	)
}))

function makeFakeConnection(): Connection {
	return {} as Connection
}

const fakeLogger: Logger = {
	info: vi.fn(),
	warn: vi.fn(),
	error: vi.fn(),
	child: vi.fn(function () {
		return fakeLogger
	}),
	namespace: ["test"]
} as any

const fakeConfig: HomeAssistantIntegrationResolvedConfig = {
	baseUrl: "http://fake-ha",
	token: "abc",
	integrationName: "hass"
} as any

function expectState(actor: any, expected: any) {
	expect(actor.getSnapshot().matches(expected)).toBe(true)
}

async function flush() {
	await Promise.resolve()
	await Promise.resolve()
}

function initializeWs(wsActor: any, connection: Connection) {
	wsActor.send({
		type: "READY",
		hassClient: {} as any,
		connection
	})

	wsActor.send({ type: "SUBSCRIBE-DONE" })
	wsActor.send({ type: "ENTITIES-CACHE-POPULATE-DONE" })
}

describe("CompanionConnectionManager", () => {
	let wsActor: ReturnType<typeof createActor>
	let companionActor: ReturnType<typeof createActor>
	let manager: CompanionConnectionManager
	let fakeConnection: Connection

	beforeEach(() => {
		vi.clearAllMocks()

		fakeConnection = makeFakeConnection()

		wsActor = createActor(websocketStateMachineDefinition)
		companionActor = createActor(companionStateMachineDefinition)

		manager = new CompanionConnectionManager(
			fakeConfig,
			{} as any,
			wsActor,
			companionActor,
			fakeLogger
		)

		wsActor.start()
		companionActor.start()
	})

	afterEach(() => {
		wsActor.stop()
		companionActor.stop()
	})

	it("nominal: checking → subscribes → available", async () => {
		versionMock.mockResolvedValueOnce({ version: 1 })
		subscribeMock.mockResolvedValueOnce(undefined)

		initializeWs(wsActor, fakeConnection)

		await flush()

		expect(versionMock).toHaveBeenCalledTimes(1)
		expect(subscribeMock).toHaveBeenCalledTimes(1)

		expectState(companionActor, "available")
		expect(companionActor.getSnapshot().context.companionClient).not.toBeNull()
	})

	it("keep checking when companion is not found", async () => {
		versionMock.mockRejectedValueOnce(
			new CompanionNotAvailableError({
				namespace: ["test"]
			} as any)
		)

		initializeWs(wsActor, fakeConnection)

		await flush()

		expect(versionMock).toHaveBeenCalledTimes(1)
		expect(subscribeMock).not.toHaveBeenCalled()

		expectState(companionActor, "checking")
	})

	it("becomes unavailable on incompatible version", async () => {
		versionMock.mockResolvedValueOnce({ version: 999 })

		initializeWs(wsActor, fakeConnection)

		await flush()

		expect(versionMock).toHaveBeenCalledTimes(1)

		expect(fakeLogger.error).toHaveBeenCalledWith(
			"Companion version is not compatible, disabling companion features until Home Assistant reconnects",
			expect.any(CompanionVersionNotCompatibleError)
		)
		expect(fakeLogger.error).not.toHaveBeenCalledWith(
			"Error while checking companion presence",
			expect.anything()
		)

		expectState(companionActor, "unavailable")
	})

	it("becomes unavailable if subscribe fails", async () => {
		versionMock.mockResolvedValueOnce({ version: 1 })
		subscribeMock.mockRejectedValueOnce(new Error("subscribe failed"))

		initializeWs(wsActor, fakeConnection)

		await flush()

		expect(versionMock).toHaveBeenCalledTimes(1)
		expect(subscribeMock).toHaveBeenCalledTimes(1)

		expect(fakeLogger.error).toHaveBeenCalledWith(
			"Error while checking companion presence",
			expect.any(Error)
		)

		expectState(companionActor, "unavailable")
	})

	it("cleanly unsubscribes on CLOSE", async () => {
		versionMock.mockResolvedValueOnce({ version: 1 })
		subscribeMock.mockResolvedValueOnce(undefined)
		unsubscribeMock.mockResolvedValueOnce(undefined)

		initializeWs(wsActor, fakeConnection)
		await flush()

		expectState(companionActor, "available")

		companionActor.send({ type: "CLOSE" })
		await flush()

		expect(unsubscribeMock).toHaveBeenCalledTimes(1)

		expectState(companionActor, "disconnected")
	})
})
