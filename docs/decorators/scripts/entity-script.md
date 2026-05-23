# @EntityScript
Use it on a script class to configure:

- a default target for the script, you can use the whole [EntityTarget](../../entity-target.md) selector.
- all the other options of the [@Script()](https://github.com/Armaell/owlbrain-core/docs/decorators/scripts/script.md) decorator

```ts
// We create two instances of LightsAutomation, each one for a different light entity
@EntityScript({ entity_id: "light.kitchen" })
@EntityScript({ entity_id: "light.bedroom" })
export class LightsAutomation {
  private light = lightEntity(this) // the entity handler will point to either "light.kitchen" or "light.bedroom" depending of the instance

  // the event handler listen to "light.kitchen" or "light.bedroom" turning `on` depending of the instance
  @OnStateChange({ to: "on" })
    async onTurningOn(event: OwlEntityUpdatedEvent) { ... }
}
```

> [!NOTE]
> The particular decorator is optional and only serves to configure script-wide parameters. In most case the default [@Script()](https://github.com/Armaell/owlbrain-core/docs/decorators/scripts/script.md) class decorator is enough.
