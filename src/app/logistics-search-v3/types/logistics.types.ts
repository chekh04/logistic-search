// export type ShippingType = 'sea' | 'air' | 'road' | 'railway';
export enum ShippingTypeEnum {
  SEA = 'sea',
  AIR = 'air',
  ROAD = 'road',
  RAILWAY = 'railway',
}

export interface TruckTypeOption {
	value: string;
	viewValue: string;
}


export enum TruckType {
  TILT_22_86 = 'Tilt, 22mt/86m3',
  TILT_J0_50 = 'Tilt, 0mt/50m3',
  TILT_10_50 = "Tilt, 10mt/50m3",
  TILT_5_35 = "Tilt, 5mt/35m3",
  MEGA_22_100 = 'Mega, 22mt/100m3',
  JUMBO_22_120 = 'Jumbo, 22mt/120m3',
  DRY_VAN_10_50 = 'Dry van, ~ 10mt/50m3 (1750ft3)',
  DRY_VAN_22_86 = 'Dry van, ~ 22mt/86m3 (3050ft3)',
  DRY_VAN_28 = "Dry van, 28",
  DRY_VAN_45 = "Dry van, 45",
  DRY_VAN_48 = "Dry van, 48",
  DRY_VAN_53 = "Dry van, 53",
  METAL_B_TRUCK_22_86 = 'Metal body truck, 22mt/86m3',
  METAL_B_VAN_10_50 = 'Metal body van, 10mt/50m3',
  VAN_2_14 = 'Van, 2mt/14m3',
  CONESTOGA_48 = "Conestoga, 48",
  CONESTOGA_53 = "Conestoga, 53",
  ISOTERM_TRUCK_22_86 = 'Isoterm truck, 22mt/86m3',
  ISOTERM_VAN_22_86 = 'Isoterm van, 22mt/86m3',
  REF_22_86 = 'Refrigerator, 22mt/86m3',
  REF_48 = "Refrigerator, 48",
  REF_53 = "Refrigerator, 53",
  REF_VAN_10_50 = "Refrigerator van, 10mt/50m3",
  DUMP_TRUCK = "Dump truck",
  TANK_TRUCK = "Tank truck",
  GRAIN_CARRIER = "Grain carrier",
  CAR_CARRIER = "Car carrier (Autocart)",
  LOGGING_PIPES_TRUCK = "Logging & pipes truck",
  DROP_SIDE_PLATFORM = "Drop-side platform",
  OPEN_PLATFORM = "Open platform",
  FLATBED_TRUCK = "Flatbed truck",
  LOWBOY_TRUCK = "Lowboy truck (Heavy loader)",
  CATTLE_TRUCK = "Cattle truck",
  COIL_TRUCK = "Coil truck",
}


export enum ContainerType {
  FULL_TRUCK_LOAD = 'Full Truck Load',
  LESS_TRUCK_LOAD = 'Less Truck Load',
  FULL_CONTAINER_LOAD = 'Full Container Load',
}
