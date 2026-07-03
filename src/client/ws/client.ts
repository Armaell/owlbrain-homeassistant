import type { Connection, HassEntity } from "home-assistant-js-websocket"

import type {
	ActionCall,
	AreaRegistryEntry,
	EntityRegistryEntry,
	ServiceCallResponse
} from "./types"

/**
 * Wrapper around the Home Assistant WebSocket connection.
 * Provides typed helpers for common HA commands
 */
export class HomeAssistantClient {
	/**
	 * Websocket requires caller to set whether a response is excepted or not.
	 * Auto-detect the requirement in behalf of the user
	 */
	private servicesRequiringReturnTrue = new Set<string>()

	constructor(private conn: Connection) {}

	/**
	 * Send a raw WebSocket message and return the typed result.
	 *
	 * @param args - Arguments passed to `sendMessagePromise`
	 */
	async sendMessage<Result>(
		...args: Parameters<Connection["sendMessagePromise"]>
	): Promise<Result> {
		return this.conn.sendMessagePromise<Result>(...args)
	}

	/**
	 * Call a Home Assistant service
	 *
	 * @remarks automatic handling of `return_response` requirements.
	 */
	async action(args: ActionCall): Promise<ServiceCallResponse> {
		const return_response =
			args.return_response ??
			this.servicesRequiringReturnTrue.has(`${args.domain}.${args.service}`)

		const callArgs = {
			type: "call_service",
			domain: args.domain,
			service: args.service,
			service_data: args.data,
			target: args.target,
			return_response
		}

		try {
			return await this.sendMessage<ServiceCallResponse>(callArgs)
		} catch (e: any) {
			if (
				e.code === "service_validation_error" &&
				e.translation_key === "service_lacks_response_request" &&
				return_response === false
			) {
				this.servicesRequiringReturnTrue.add(`${args.domain}.${args.service}`)
				return this.action({ ...args, return_response: true })
			}
			throw e
		}
	}

	async getStates() {
		return this.sendMessage<HassEntity[]>({
			type: "get_states"
		})
	}

	async getEntityRegistryList() {
		return this.sendMessage<EntityRegistryEntry[]>({
			type: "config/entity_registry/list"
		})
	}

	async getAreaRegistryList() {
		return this.sendMessage<AreaRegistryEntry[]>({
			type: "config/area_registry/list"
		})
	}
}
