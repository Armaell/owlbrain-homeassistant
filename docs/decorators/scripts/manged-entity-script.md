# @ManagedEntityScript
Use it on a script class to configure:

- a default target for the script, you can use the whole [EntityTarget](../../entity-target.md) selector.
- all the other options of the [@Script()](https://github.com/Armaell/owlbrain-core/docs/decorators/scripts/script.md) decorator

The targeted entity will also be created in home assistant through the [companion app](https://github.com/Armaell/owlbrain-homeassistant-companion)

```ts
// When connecting to Home Assistant, a "sensor.random_seed" will be created
@EntityScript({ entity: {
  entity_id: "sensor.random_seed"
}})
export class RandomSeedEntity {
  private sensor = managedSensorEntity(this) // we create a handle to "sensor.random_seed"

  @OnStart()
  async onStart(event: OwlEvent) {
    // On each owlbrain start, we assign a new random value to our sensor
    await this.sensor.setState( Math.random())
  }
}
```
