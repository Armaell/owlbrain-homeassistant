import { Logger, OwlBrain, type OwlEvent, Schedule } from "owlbrain-core"
import {
	EntityScript,
	HomeAssistantIntegration,
	OnManagedEntityAction,
	type OnManagedSwitchEntityActionReturn,
	type OwlManagedSwitchEntityActionEvent,
	managedSwitchEntity
} from "owlbrain-homeassistant"

const logger = new Logger(["example"])

/**
 * Basic example showing **how to create a managed entity**, **react to its actions** and **set its state**, but also:
 * - How to start OwlBrain
 * - How to do add the HomeAssistantIntegration
 * - How to use the schedule decorator
 *
 * You can run this example with `npm run example managed-entity`
 */
@EntityScript({ entity_id: "switch.my_switch" })
class ManagedEntityExample {
	private logger = logger.child(["script"])

	mySwitch = managedSwitchEntity(this)

	@OnManagedEntityAction({})
	async onStateChange(
		event: OwlManagedSwitchEntityActionEvent
	): Promise<OnManagedSwitchEntityActionReturn> {
		if (event.data.action === "turn_on") {
			this.logger.info("switch turned on")
			return { state: "on" }
		} else {
			this.logger.info("switch turned off")
			return { state: "off" }
		}
	}

	@Schedule.text("every 30 seconds")
	async autoReset(event: OwlEvent) {
		await this.mySwitch.setState("off")
		this.logger.info("auto reset switch")
	}
}

async function main() {
	const owlbrain = await OwlBrain.withIntegration(
		HomeAssistantIntegration({
			baseUrl: process.env.HA_URL!,
			token: process.env.HA_TOKEN!,
			managed: {
				entities: [
					{
						entity_id: "switch.my_switch"
					}
				]
			}
		})
	).start()

	logger.info("Waiting for OwlBrain to stop")

	await owlbrain.wait()

	logger.info("🦉🧠")
}

main()
