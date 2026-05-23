import { z } from "zod"

// #region List Devices

export type CompanionListDevicesResponse = {
	devices: string[]
}

// #endregion
// #region Upsert Device

export const CompanionUpsertDeviceSchema = z.object({
	device_id: z.string(),
	name: z.string().optional(),
	connections: z.string().optional(),
	manufacturer: z.string().optional(),
	model: z.string().optional(),
	sw_version: z.string().optional(),
	hw_version: z.string().optional(),
	serial_number: z.string().optional(),
	via_device: z.string().optional(),
	suggested_area: z.string().optional(),
	configuration_url: z.string().optional()
})

export type CompanionUpsertDevice = z.infer<typeof CompanionUpsertDeviceSchema>

export interface CompanionUpsertDeviceResponse {
	action: "created" | "updated"
	device: CompanionUpsertDevice
}

// #endregion
// #region Delete Device

export interface CompanionDeleteDevice {
	device_id: string
}

// #endregion
// #region List Entities

export type CompanionListEntitiesResponse = {
	entities: string[]
}

// #endregion
// #region Upsert Entity

const BaseUpsertEntity = z.object({
	entity_id: z.string(),
	name: z.string().optional(),
	device_id: z.string().optional(),
	entity_category: z.enum(["config", "diagnostic"]).optional(),
	icon: z.string().optional(),
	translation_key: z.string().optional(),
	entity_picture: z.string().optional()
})

const SensorDeviceClass = z.enum([
	"temperature",
	"humidity",
	"pressure",
	"power",
	"energy",
	"voltage",
	"current",
	"timestamp"
])

const SensorStateClass = z.enum(["measurement", "total", "total_increasing"])

const CompanionUpsertSensorEntitySchema = BaseUpsertEntity.extend({
	entity_id: z.string().regex(/^sensor\./),
	unit: z.string().optional(),
	device_class: SensorDeviceClass.optional(),
	state_class: SensorStateClass.optional()
})

export type CompanionUpsertSensorEntity = z.infer<
	typeof CompanionUpsertSensorEntitySchema
>

const BinarySensorDeviceClass = z.enum([
	"battery",
	"battery_charging",
	"cold",
	"connectivity",
	"door",
	"garage_door",
	"gas",
	"heat",
	"light",
	"lock",
	"moisture",
	"motion",
	"moving",
	"occupancy",
	"opening",
	"plug",
	"power",
	"presence",
	"problem",
	"running",
	"safety",
	"smoke",
	"sound",
	"tamper",
	"update",
	"vibration",
	"window"
])

const CompanionUpsertBinarySensorEntitySchema = BaseUpsertEntity.extend({
	entity_id: z.string().regex(/^binary_sensor\./),
	device_class: BinarySensorDeviceClass.optional()
})

export type CompanionUpsertBinarySensorEntity = z.infer<
	typeof CompanionUpsertBinarySensorEntitySchema
>

const SwitchDeviceClass = z.enum(["outlet", "switch"])

const CompanionUpsertSwitchEntitySchema = BaseUpsertEntity.extend({
	entity_id: z.string().regex(/^switch\./),
	device_class: SwitchDeviceClass.optional()
})

export type CompanionUpsertSwitchEntity = z.infer<
	typeof CompanionUpsertSwitchEntitySchema
>

const ButtonDeviceClass = z.enum([
	"restart",
	"update",
	"identify",
	"pairing",
	"config",
	"diagnostic",
	"factory_reset",
	"safe_mode",
	"shutdown",
	"start",
	"stop"
])

const CompanionUpsertButtonEntitySchema = BaseUpsertEntity.extend({
	entity_id: z.string().regex(/^button\./),
	device_class: ButtonDeviceClass.optional()
})

export type CompanionUpsertButtonEntity = z.infer<
	typeof CompanionUpsertButtonEntitySchema
>

const CoverSupportedFeatures = z.union([
	z.array(
		z.enum([
			"open",
			"close",
			"stop",
			"set_position",
			"open_tilt",
			"close_tilt",
			"stop_tilt",
			"set_tilt_position"
		])
	),
	z.number()
])

const CompanionUpsertCoverEntitySchema = BaseUpsertEntity.extend({
	entity_id: z.string().regex(/^cover\./),
	supported_features: CoverSupportedFeatures.optional()
})

export type CompanionUpsertCoverEntity = z.infer<
	typeof CompanionUpsertCoverEntitySchema
>

const CompanionUpsertSelectEntitySchema = BaseUpsertEntity.extend({
	entity_id: z.string().regex(/^select\./),
	options: z.array(z.string())
})

export type CompanionUpsertSelectEntity = z.infer<
	typeof CompanionUpsertSelectEntitySchema
>

const NumberDeviceClass = z.enum([
	"absolute_humidity",
	"apparent_power",
	"aqi",
	"area",
	"atmospheric_pressure",
	"battery",
	"blood_glucose_concentration",
	"carbon_dioxide",
	"carbon_monoxide",
	"current",
	"data_rate",
	"data_size",
	"distance",
	"duration",
	"energy",
	"energy_distance"
])

const CompanionUpsertNumberEntitySchema = BaseUpsertEntity.extend({
	entity_id: z.string().regex(/^number\./),
	min: z.number().optional(),
	max: z.number().optional(),
	step: z.number().optional(),
	mode: z.enum(["auto", "box", "slider"]).optional(),
	unit: z.string().optional(),
	device_class: NumberDeviceClass.optional()
})

export type CompanionUpsertNumberEntity = z.infer<
	typeof CompanionUpsertNumberEntitySchema
>

const LightSupportedColorModes = z.enum([
	"onoff",
	"brightness",
	"color_temp",
	"rgb",
	"rgbw",
	"rgbww",
	"hs",
	"xy",
	"white"
])

const CompanionUpsertLightEntitySchema = BaseUpsertEntity.extend({
	entity_id: z.string().regex(/^light\./),
	supported_color_modes: z.array(LightSupportedColorModes)
})

export type CompanionUpsertLightEntity = z.infer<
	typeof CompanionUpsertLightEntitySchema
>

export const CompanionUpsertEntitySchema = z.union([
	CompanionUpsertSensorEntitySchema,
	CompanionUpsertBinarySensorEntitySchema,
	CompanionUpsertSelectEntitySchema,
	CompanionUpsertSwitchEntitySchema,
	CompanionUpsertButtonEntitySchema,
	CompanionUpsertNumberEntitySchema,
	CompanionUpsertLightEntitySchema,
	CompanionUpsertCoverEntitySchema
])

export type CompanionUpsertEntity = z.infer<typeof CompanionUpsertEntitySchema>

export interface CompanionUpsertEntityResponse {
	action: "created" | "updated"
	entity: CompanionUpsertEntity
}
// #endregion
// #region Update Entity

export interface CompanionUpdateEntity {
	entity_id: string
}

// #endregion
// #region Delete Entity

export interface CompanionDeleteEntity {
	entity_id: string
}

// #endregion
