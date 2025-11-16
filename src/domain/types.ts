export type SnowLoadZoneId = '1' | '1a' | '2' | '2a' | '3';

export interface LocationInfo {
  projectName: string;
  address?: string;
  postalCode?: string;
  municipality?: string;
  district?: string;
  federalState?: string;
  zoneSource?: 'manual' | 'lookup';
}

export interface SurfaceOverrides {
  groundSnowLoad: boolean;
  roofSnowLoad: boolean;
  lineLoad: boolean;
  holderSpacing: boolean;
}

export interface SurfaceManualValues {
  groundSnowLoad?: number;
  roofSnowLoad?: number;
  lineLoad?: number;
  holderSpacing?: number;
}

export interface RoofSurface {
  id: string;
  name: string;
  zone: SnowLoadZoneId | '';
  altitude: number | null;
  referenceAltitude?: number | null;
  northGermanPlain?: boolean;
  slope: number;
  guardDistance: number;
  surfaceWidth: number;
  surfaceLength: number;
  shapeCoefficient: number;
  exposureCoefficient: number;
  thermalCoefficient: number;
  additionalFactor: number;
  guardRows: number;
  holderCapacity: number;
  roofCapacity?: number | null;
  notes?: string;
  manual: SurfaceManualValues;
  overrides: SurfaceOverrides;
}

export interface Project {
  id: string;
  location: LocationInfo;
  altitudeReference?: string;
  altitude: number | null;
  createdAt: string;
  updatedAt: string;
  surfaces: RoofSurface[];
  notes?: string;
}

export interface SurfaceCalculation {
  groundSnowLoad: number;
  roofSnowLoad: number;
  lineLoadPerMeter: number;
  totalLineLoad: number;
  lineLoadPerRow: number;
  recommendedHolderSpacing: number;
  auto: {
    groundSnowLoad: number;
    roofSnowLoad: number;
    lineLoadPerMeter: number;
    recommendedHolderSpacing: number;
  };
  derivation: {
    roofSnowLoad: {
      groundSnowLoad: number;
      shapeCoefficient: number;
      exposureCoefficient: number;
      thermalCoefficient: number;
      additionalFactor: number;
    };
    lineLoad: {
      roofSnowLoad: number;
      guardDistance: number;
      slopeDeg: number;
      slopeRad: number;
    };
    holderSpacing: {
      lineLoadPerRow: number;
      guardRows: number;
      holderCapacity: number;
    };
  };
  failSafe: {
    roofCapacity: number | null;
    capacityMargin: number | null;
    capacityRatio: number | null;
    lineLoadAtCapacity: number | null;
    holderLimitPerRow: number | null;
    spacingAtCapacity: number | null;
  };
  warnings: string[];
}

export interface SurfaceWithResult {
  surface: RoofSurface;
  result: SurfaceCalculation;
}

