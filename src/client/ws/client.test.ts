import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Connection } from "home-assistant-js-websocket"
import { HomeAssistantClient } from "./client"

type MockedConnection = Connection & {
	sendMessagePromise: ReturnType<typeof vi.fn>
}

function mockConn(): MockedConnection {
	return {
		sendMessagePromise: vi.fn()
	} as unknown as MockedConnection
}

describe("HomeAssistantClient", () => {
	let conn: MockedConnection
	let client: HomeAssistantClient

	beforeEach(() => {
		conn = mockConn()
		client = new HomeAssistantClient(conn)
	})

	describe("action()", () => {
		describe("service requires return_response: true", () => {
			it("returns data when explicitly providing return_response: true", async () => {
				conn.sendMessagePromise = vi.fn().mockResolvedValue({ ok: true })

				const result = await client.action({
					domain: "light",
					service: "turn_on",
					data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: true
				})

				expect(conn.sendMessagePromise).toHaveBeenCalledWith({
					type: "call_service",
					domain: "light",
					service: "turn_on",
					service_data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: true
				})

				expect(result).toEqual({ ok: true })
			})

			it("auto-detects return_response when not explicitly providing return_response: true", async () => {
				const error = Object.assign(new Error("needs return_response"), {
					code: "service_validation_error",
					translation_key: "service_lacks_response_request"
				})

				conn.sendMessagePromise = vi
					.fn()
					// First call throws
					.mockRejectedValueOnce(error)
					// Second call succeeds
					.mockResolvedValueOnce({ ok: true })

				const result = await client.action({
					domain: "light",
					service: "turn_on",
					data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: undefined
				})

				// First call: return_response = false (default)
				expect(conn.sendMessagePromise.mock.calls[0][0]).toEqual({
					type: "call_service",
					domain: "light",
					service: "turn_on",
					service_data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: false
				})

				// Second call: return_response = true (retry)
				expect(conn.sendMessagePromise.mock.calls[1][0]).toEqual({
					type: "call_service",
					domain: "light",
					service: "turn_on",
					service_data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: true
				})

				expect(result).toEqual({ ok: true })
			})
		})
		describe("service does not requires return_response: true", () => {
			it("returns data when explicitly providing return_response: false", async () => {
				conn.sendMessagePromise = vi.fn().mockResolvedValue({ ok: true })

				const result = await client.action({
					domain: "light",
					service: "turn_on",
					data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: false
				})

				expect(conn.sendMessagePromise).toHaveBeenCalledWith({
					type: "call_service",
					domain: "light",
					service: "turn_on",
					service_data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: false
				})

				expect(result).toEqual({ ok: true })
			})

			it("auto-detects return_response when not explicitly providing return_response: false", async () => {
				conn.sendMessagePromise = vi.fn().mockResolvedValue({ result: 42 })

				const result = await client.action({
					domain: "light",
					service: "turn_on",
					data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: undefined
				})

				expect(conn.sendMessagePromise).toHaveBeenCalledWith({
					type: "call_service",
					domain: "light",
					service: "turn_on",
					service_data: {},
					target: {
						entity_id: "light.test"
					},
					return_response: false
				})

				expect(result).toEqual({ result: 42 })
			})
		})
	})
})
