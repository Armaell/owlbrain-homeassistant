# Managed entities

You can create entities in Home Assistant from your owlbrain script using the [companion app](https://github.com/Armaell/owlbrain-homeassistant-companion).

Once installed you can create entities like this:
```ts
HomeAssistantIntegration({
		...,
		managed: {
			devices: [
				{
					device_id: "some_device",
					name: "Big device",
				}
			],
			entities: [
				{
					entity_id: "switch.enable"
				},
				{
					entity_id: "sensor.super",
					name: "My super sensor",
					device_id: "some_device"
				},
				{
					entity_id: "select.greeting",
					name: "Please select the greeting of the day:",
					options: ["Hi", "Salut", "Hola", "Hei", "Namaste", "Osu"]
				},
			]
		}
	})
```
The entities and devices will be created on startup. Including any change you make later, if you update any entity/device metadata or simply remove them, the changes will be reflected on the next startup.

## Manually set state
You can use an handle like `managedSensorEntity`, `managedBinarySensorEntity`, `managedSwitchEntity`. See the full [entities handle list](./entity-handles.md).

Those are the same handles than single entity handles, but also exposes a `setState()` function or any other setter to existing attributes.

```ts
const switch = const managedSwitchEntity({ entity_id: "switch.enable" })
await switch.setState("on")
```

## Update state on entity action
When a user interact with your entity, the entity actually has no behavior by default. By example, if you create a managed light and the user try to turn it on, it will not go to the `on` state by default. You will have to monitor the `turn_on` action and then decide which state to update the entity.

See the [@OnManagedEntityAction](./decorators/events/on-managed-entity-action.md) decorator
