# @OnManagedEntityAction
This listen to the actions of a managed entity, then allow to update its state or any of its attribute.

In input you get the `OwlManagedEntityActionEvent`.

## Event
| Field | Type | Description |
|-------|-------|-------------|
| `entity_id` | string | id of the entity at the origin of the event
| `action` | string | name of the triggered action
| `data` | object | data specifically relevant to the action

## Returned data update the state
a `@OnManagedEntityAction` can have a return value. It will update the entity state or attributes specified.

If nothing is return, then the entity is not updated.

## Example

```ts
@Script()
class MySelector {
	private selector = managedSelectorEntity({ entity_id: "select.language" })

	@OnManagedEntityAction({})
	async onStateChange(event: OwlManagedEntityActionEvent): Promise<OnManagedEntityActionReturn> {
		if(event.data.data.option !== "French") {
			return {
				"option": event.data.data.option
			}
		}
	}
}
```
In this example where the user select a language, we simply return the selected value to update to the desired one.

Except for "French", where we do nothing.\
Désolé.
