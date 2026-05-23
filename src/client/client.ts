import type { CompanionClient } from "./companion/client"
import type { CompanionStateMachineActor } from "./companion/connection-manager.state"
import type { HomeAssistantClient } from "./ws/client"
import type { WebsocketStateMachineActor } from "./ws/connection-manager.state"

/**
 * Exposes Home Assistant websocket client
 */
export class Client {
	private _hass: HomeAssistantClient | null = null
	private _companion: CompanionClient | null = null

	constructor(
		private wsState: WebsocketStateMachineActor,
		private companionState: CompanionStateMachineActor
	) {
		this.wsState.subscribe((state) => {
			this._hass = state.context.hassClient
		})
		this.companionState.subscribe((state) => {
			this._companion = state.context.companionClient
		})
	}

	/** Access to home assistant commands (if connected to home assistant) */
	public get hass() {
		return this._hass
	}

	/** Access to companion commands (if connected to home assistant and companion is installed) */
	public get companion() {
		return this._companion
	}
}
