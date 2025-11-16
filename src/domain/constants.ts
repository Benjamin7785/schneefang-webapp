import { SnowLoadZoneId } from './types';

export interface SnowLoadZoneDefinition {
  id: SnowLoadZoneId;
  label: string;
  baseLoad: number;
  altitudeFactor: number;
  baseAltitude: number;
  maxAltitude: number;
  exceptionalMultiplier?: number;
}

export const SNOW_LOAD_ZONES: Record<SnowLoadZoneId, SnowLoadZoneDefinition> = {
  '1': {
    id: '1',
    label: 'Zone 1',
    baseLoad: 0.7,
    altitudeFactor: 0.0007,
    baseAltitude: 200,
    maxAltitude: 1500,
  },
  '1a': {
    id: '1a',
    label: 'Zone 1a',
    baseLoad: 0.9,
    altitudeFactor: 0.0007,
    baseAltitude: 200,
    maxAltitude: 1500,
  },
  '2': {
    id: '2',
    label: 'Zone 2',
    baseLoad: 0.85,
    altitudeFactor: 0.0007,
    baseAltitude: 200,
    maxAltitude: 1500,
  },
  '2a': {
    id: '2a',
    label: 'Zone 2a',
    baseLoad: 1.1,
    altitudeFactor: 0.0007,
    baseAltitude: 200,
    maxAltitude: 1500,
  },
  '3': {
    id: '3',
    label: 'Zone 3',
    baseLoad: 1.1,
    altitudeFactor: 0.0011,
    baseAltitude: 200,
    maxAltitude: 1500,
  },
};

export const DEFAULT_SHAPE_COEFFICIENT = 0.8;
export const DEFAULT_EXPOSURE_COEFFICIENT = 1.0;
export const DEFAULT_THERMAL_COEFFICIENT = 1.0;
export const DEFAULT_ADDITIONAL_FACTOR = 1.0;
export const DEFAULT_GUARD_ROWS = 1;
export const DEFAULT_HOLDER_CAPACITY = 5; // kN

export const COOKIE_NAME = 'schneefang_projects';
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // one year

