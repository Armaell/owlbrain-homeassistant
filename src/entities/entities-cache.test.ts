import { beforeEach, describe, expect, it, vi } from "vitest"
import type { HassEntity, HassServiceTarget } from "home-assistant-js-websocket"
import { EntitiesCache } from "./entities-cache"
import type { AreaRegistryEntry, EntityRegistryEntry } from "../client/ws/types"

const makeState = (id: string): HassEntity => ({
	entity_id: id,
	state: "on",
	attributes: {},
	last_changed: "",
	last_updated: "",
	context: { id: "", parent_id: null, user_id: null }
})

const makeReg = (
	id: string,
	extra: Partial<EntityRegistryEntry> = {}
): EntityRegistryEntry => ({
	id,
	entity_id: id,
	unique_id: id,
	device_id: null,
	area_id: null,
	floor_id: null,
	labels: [],
	name: null,
	original_name: null,
	...extra
})

const makeArea = (
	id: string,
	extra: Partial<AreaRegistryEntry> = {}
): AreaRegistryEntry => ({
	area_id: id,
	name: id,
	aliases: [],
	floor_id: null,
	icon: null,
	...extra
})

const mockWsMachine = () => ({
	subscribe: vi.fn(),
	send: vi.fn()
})

const mockClient = () => ({
	hass: {
		getStates: vi.fn(),
		getEntityRegistryList: vi.fn(),
		getAreaRegistryList: vi.fn()
	}
})

describe("EntitiesCache", () => {
	let cache: EntitiesCache
	let ws: ReturnType<typeof mockWsMachine>
	let client: ReturnType<typeof mockClient>

	beforeEach(async () => {
		ws = mockWsMachine()
		client = mockClient()

		client.hass.getStates.mockResolvedValue([
			makeState("light.kitchen"),
			makeState("light.living"),
			makeState("sensor.temp")
		])

		client.hass.getEntityRegistryList.mockResolvedValue([
			makeReg("light.kitchen", {
				device_id: "devA",
				area_id: "kitchen",
				labels: ["thermal"]
			}),
			makeReg("light.living", {
				device_id: "devB",
				area_id: "living"
			}),
			makeReg("sensor.temp", { device_id: "devA", area_id: "kitchen" })
		])

		client.hass.getAreaRegistryList.mockResolvedValue([
			makeArea("kitchen", { floor_id: "floor1" }),
			makeArea("living", { floor_id: "floor2" })
		])

		cache = new EntitiesCache(ws as any, client as any)

		// Manually trigger populate()
		await cache["populate"]()
	})

	describe("matchesTarget()", () => {
		const matchCases: {
			name: string
			entityId: string
			target: HassServiceTarget
			expected: boolean
		}[] = [
			{
				name: "match by entity_id",
				entityId: "light.kitchen",
				target: { entity_id: "light.kitchen" },
				expected: true
			},
			{
				name: "no match by entity_id",
				entityId: "light.living",
				target: { entity_id: "light.kitchen" },
				expected: false
			},
			{
				name: "match by device_id",
				entityId: "sensor.temp",
				target: { device_id: "devA" },
				expected: true
			},
			{
				name: "no match by device_id",
				entityId: "light.living",
				target: { device_id: "devA" },
				expected: false
			},
			{
				name: "match by area_id",
				entityId: "light.living",
				target: { area_id: "living" },
				expected: true
			},
			{
				name: "match with array entity_id",
				entityId: "sensor.temp",
				target: { entity_id: ["light.kitchen", "sensor.temp"] },
				expected: true
			},
			{
				name: "empty target always true",
				entityId: "unknown.entity",
				target: {},
				expected: true
			},
			{
				name: "match by label_id",
				entityId: "light.kitchen",
				target: { label_id: "thermal" },
				expected: true
			},
			{
				name: "unknown entity always false",
				entityId: "unknown.entity",
				target: { device_id: "devA" },
				expected: false
			},
			{
				name: "match by floor_id",
				entityId: "light.kitchen",
				target: { floor_id: "floor1" },
				expected: true
			},
			{
				name: "no match by floor_id",
				entityId: "light.living",
				target: { floor_id: "floor1" },
				expected: false
			}
		]

		matchCases.forEach((tc) => {
			it(tc.name, () => {
				expect(cache.matchesTarget(tc.entityId, tc.target)).toBe(tc.expected)
			})
		})
	})

	describe("resolveTarget", () => {
		const resolveCases: {
			name: string
			target: HassServiceTarget
			expected: string[]
		}[] = [
			{
				name: "resolve by entity_id",
				target: { entity_id: "light.kitchen" },
				expected: ["light.kitchen"]
			},
			{
				name: "resolve by device_id",
				target: { device_id: "devA" },
				expected: ["light.kitchen", "sensor.temp"]
			},
			{
				name: "resolve by area_id",
				target: { area_id: "living" },
				expected: ["light.living"]
			},
			{
				name: "resolve array entity_id",
				target: { entity_id: ["sensor.temp", "light.living"] },
				expected: ["sensor.temp", "light.living"]
			}
		]

		resolveCases.forEach((tc) => {
			it(tc.name, () => {
				const res = cache.resolveTarget(tc.target)
				expect(res.map((e) => e.entity_id).sort()).toEqual(tc.expected.sort())
			})
		})
	})

	describe("get()", () => {
		it("returns merged entity + state + area", () => {
			const ent = cache.get("light.kitchen")
			expect(ent).toBeDefined()
			expect(ent?.entity_id).toBe("light.kitchen")
			expect(ent?.state).toBe("on")
			expect(ent?.area?.area_id).toBe("kitchen")
		})

		it("returns undefined for unknown entity", () => {
			expect(cache.get("does.not.exist")).toBeUndefined()
		})
	})

	describe("updateFromStateChangedEvent()", () => {
		it("updates state when new_state exists", () => {
			cache.updateFromStateChangedEvent({
				data: {
					entity_id: "light.kitchen",
					new_state: { ...makeState("light.kitchen"), state: "off" },
					old_state: null
				}
			} as any)

			expect(cache.get("light.kitchen")?.state).toBe("off")
		})

		it("removes state when new_state is null", () => {
			cache.updateFromStateChangedEvent({
				data: {
					entity_id: "sensor.temp",
					new_state: null,
					old_state: makeState("sensor.temp")
				}
			} as any)

			expect(cache.get("sensor.temp")?.state).toBeUndefined()
		})
	})

	describe("createFromEntityRegistryEvent()", () => {
		it("adds a new entity registry entry", () => {
			cache.createFromEntityRegistryEvent({
				data: { entity_entry: makeReg("switch.new", { device_id: "devX" }) }
			} as any)

			expect(cache.get("switch.new")).toBeDefined()
			expect(cache.get("switch.new")?.device_id).toBe("devX")
		})
	})

	describe("updateFromEntityRegistryEvent()", () => {
		it("updates an existing registry entry", () => {
			cache.updateFromEntityRegistryEvent({
				data: {
					entity_id: "light.kitchen",
					changes: { area_id: "living" }
				}
			} as any)

			expect(cache.get("light.kitchen")?.area_id).toBe("living")
		})
	})

	describe("removeFromEntityRegistryEvent()", () => {
		it("removes entity from registry and states", () => {
			cache.removeFromEntityRegistryEvent({
				data: { entity_id: "sensor.temp" }
			} as any)

			expect(cache.get("sensor.temp")).toBeUndefined()
		})
	})

	describe("updateFromAreaRegistryEvent()", () => {
		it("updates an existing area", () => {
			cache.updateFromAreaRegistryEvent({
				data: {
					area_id: "kitchen",
					changes: { name: "Cuisine" }
				}
			} as any)

			expect(cache.get("light.kitchen")?.area?.name).toBe("Cuisine")
		})
	})

	describe("createFromAreaRegistryEvent()", () => {
		it("adds a new area", () => {
			cache.createFromAreaRegistryEvent({
				data: { area: makeArea("garage") }
			} as any)

			cache.createFromEntityRegistryEvent({
				data: { entity_entry: makeReg("light.garage", { area_id: "garage" }) }
			} as any)

			expect(cache.get("light.garage")?.area?.area_id).toBe("garage")
		})
	})

	describe("removeFromAreaRegistryEvent()", () => {
		it("removes area and clears entity area reference", () => {
			cache.removeFromAreaRegistryEvent({
				data: { area_id: "kitchen" }
			} as any)

			expect(cache.get("light.kitchen")?.area).toBeUndefined()
		})
	})
})
