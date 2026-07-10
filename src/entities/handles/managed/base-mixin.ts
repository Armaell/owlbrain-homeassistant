import { Logger, container } from "owlbrain-core"
import type { ManagedRegistry } from "../../managed-registry"
import type { Client } from "../../../client/client"

type Constructor<T = object> = new (...args: any[]) => T

interface PublicBaseEntityHandle {
	namespace: string
	domains: string[]
	entity_id: string
}

const clients = new WeakMap<object, Client>()

export function ManagedEntity<
	TBase extends Constructor<PublicBaseEntityHandle>
>(Base: TBase) {
	return class ManagedEntity extends Base {
		constructor(...args: any[]) {
			super(...args)

			const managedRegistry = container.resolve<ManagedRegistry>([
				this.namespace,
				"entity",
				"managed"
			])
			if (!managedRegistry.hasEntityId(this.entity_id)) {
				const logger = new Logger([this.namespace])
				logger.error(
					"Could not find the managed entity",
					this.entity_id,
					"in home assistant"
				)
			}

			clients.set(this, container.resolve<Client>([this.namespace, "client"]))
		}

		/**
		 * Update any specified attribute.
		 *
		 * If an attribute is not specified, its current value will be kept
		 */
		public async setData(state: Record<string, any>) {
			await clients.get(this)?.companion?.updateEntity({
				entity_id: this.entity_id,
				...state
			})
		}

		async setAvailable(available: boolean) {
			await this.setData({ available })
		}
	}
}
