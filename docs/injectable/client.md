# Client
You can call HA commands and services using the provided client

## Usage

first retrieve using either the container or the [@Inject](https://github.com/Armaell/owlbrain-core/docs/decorators/utility/inject.md) decorator.
```ts
class Ping {
	@OnStart()
	async onStart {
		const client = container.resolve<HomeAssistantClient>([
			"homeassistant",
			"client"
		])
	}
}
```
```ts
class BetterPing {
	@Inject(["homeassistant", "client"])
	private client: HomeAssistantClient
}
```

## Home Assistant Commands

> [!WARNING]
> You access the commands using the `hass` property. This property may be null is the websocket is disconnected

### Trigger action
Send a `call_service`

```ts
await this.client.hass?.action({
  domain: "light",
  service: "turn_on",
  target: { entity_id: "light.kitchen" },
  data: { brightness: 75 }
})
```

target is of type [EntityTarget](./entity-target.md)

### Send raw websocket command
All other functions are wrappers around `sendMessage`.
If you need a command that does not have an interface, call it directly like this:

```ts
await this.client.hass?.sendMessage({
  type: "call_service",
  domain: "light",
  service: "turn_on",
  target: { entity_id: "light.kitchen" },
  service_data: { brightness: 75 },
  return_response: false
})
```

### Get states
Send a `get_states`
```ts
await this.client.hass?.getStates()
```

### Get entity registry list
Send a `config/entity_registry/list`
```ts
await this.client.hass?.getEntityRegistryList()
```

### Get states
Send a `config/area_registry/list`
```ts
await this.client.hass?.getAreaRegistryList()
```

## Companion commands

> [!WARNING]
> You access the commands using the `companion` property. This property may be null is the websocket is disconnected

### Version
Return the companion protocol version
```ts
await this.client.companion?.version()
```

### List devices
List all managed device ids.

```ts
const devices = await this.client.companion?.listDevices()
```

#### Output

| Field | Type | Description |
|-------|-------|-------------|
| `devices` | string[] | list of device_id

### Upsert device
Create or update a device and its metadata.

```ts
const device = await this.client.companion?.upsertDevice({
	device_id: "fooid"
})
```

#### Inputs

| Field | Type | Required | Description |
|------|------|----------|-------------|
| `device_id` | `string` | Yes | Unique identifier of the device |
| `name` | `string` | No | Name displayed in Home Assistant UI |
| `connections` | `string` | No | Connection identifiers (e.g., MAC, Zigbee ID) |
| `manufacturer` | `string` | No | Device manufacturer. |
| `model` | `string` | No | Device model |
| `sw_version` | `string` | No | Software/firmware version |
| `hw_version` | `string` | No | Hardware version |
| `serial_number` | `string` | No | Serial number |
| `via_device` | `string` | No | Parent/bridge device ID |
| `suggested_area` | `string` | No | Suggested area/room for the device |
| `configuration_url` | `string` | No | URL to configure the device |

#### Output

| Field | Type | Description |
|-------|-------|-------------|
| `action` | `"created"` or `"updated"` |
| `device` | `CompanionUpsertDevice` | The full device metadata after upsert |

### Delete device
Delete a device and all its entities.

```ts
const device = await this.client.companion?.deleteDevice({
	device_id: "fooid"
})
```

#### Inputs

| Field | Type | Required | Description |
|------|------|----------|-------------|
| `device_id` | `string` | Yes | Unique identifier of the device |

### List entities
List all managed entities ids.

```ts
const entities = await this.client.companion?.listEntities()
```

#### Output

| Field | Type | Description |
|-------|-------|-------------|
| `entities` | string[] | list of entity_id


### Upsert entity
Create or update a entity and its metadata.

```ts
const entity = await this.client.companion?.upsertEntity({
	entity_id: "fooid"
})
```

#### Inputs

| Field | Type | Required | Description |
|------|------|----------|-------------|
| `entity_id` | `string` | Yes | Unique identifier of the entity |
| `name` | `string` | No | Name displayed in Home Assistant UI |
| `device_id` | `string` | No | Device which the entity is part of |
| `entity_category` | `config` | No
| `icon` | `string` | No | Name of the MDI icon to use (without mdi: prefix) |
| `translation_key` | `string` | No | Use a text in translations files |
| `entity_picture` | `string` | No | Url to image |device |
| and any other entity specific fields

#### Output

| Field | Type | Description |
|-------|-------|-------------|
| `action` | `"created"` or `"updated"` |
| `entity` | `CompanionUpsertEntity` | The full entity metadata after upsert |

### Update entity
Update an entity state or attributes.

```ts
const device = await this.client.companion?.upsertDevice({
	device_id: "fooid"
})
```

#### Inputs

| Field | Type | Required | Description |
|------|------|----------|-------------|
| `entity_id` | `string` | Yes | Unique identifier of the device |
| and any other entity specific fields

### Delete entity
Delete an entity. If it is attached to a device and it have no entity anymore, also delete it

```ts
const entity = await this.client.companion?.deleteEntity({
	entity_id: "fooid"
})
```

#### Inputs

| Field | Type | Required | Description |
|------|------|----------|-------------|
| `entity_id` | `string` | Yes | Unique identifier of the device |
