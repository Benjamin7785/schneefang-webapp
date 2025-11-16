import {
  DEFAULT_ADDITIONAL_FACTOR,
  DEFAULT_EXPOSURE_COEFFICIENT,
  DEFAULT_GUARD_ROWS,
  DEFAULT_HOLDER_CAPACITY,
  DEFAULT_SHAPE_COEFFICIENT,
  DEFAULT_THERMAL_COEFFICIENT,
  SNOW_LOAD_ZONES,
} from './constants';
import { RoofSurface, SurfaceCalculation } from './types';

const DEG_TO_RAD = Math.PI / 180;

export interface GroundSnowLoadOptions {
  altitude?: number | null;
  exceptionalMultiplier?: number;
}

export function calculateGroundSnowLoad(
  zoneId: RoofSurface['zone'],
  options: GroundSnowLoadOptions,
): number {
  if (!zoneId) {
    return 0;
  }

  const zone = SNOW_LOAD_ZONES[zoneId];
  if (!zone) {
    return 0;
  }

  const altitude = options.altitude ?? zone.baseAltitude;
  const boundedAltitude = Math.max(0, Math.min(altitude, zone.maxAltitude));
  let load = zone.baseLoad;

  if (boundedAltitude > zone.baseAltitude) {
    load += zone.altitudeFactor * (boundedAltitude - zone.baseAltitude);
  }

  const exceptional = options.exceptionalMultiplier ?? 1;
  return round(load * exceptional);
}

export interface RoofSnowLoadOptions {
  groundSnowLoad: number;
  shapeCoefficient?: number;
  exposureCoefficient?: number;
  thermalCoefficient?: number;
  additionalFactor?: number;
}

export function calculateRoofSnowLoad(options: RoofSnowLoadOptions): number {
  const shape = options.shapeCoefficient ?? DEFAULT_SHAPE_COEFFICIENT;
  const exposure = options.exposureCoefficient ?? DEFAULT_EXPOSURE_COEFFICIENT;
  const thermal = options.thermalCoefficient ?? DEFAULT_THERMAL_COEFFICIENT;
  const additional = options.additionalFactor ?? DEFAULT_ADDITIONAL_FACTOR;

  const load =
    options.groundSnowLoad * shape * exposure * thermal * additional;

  return round(load);
}

export interface LineLoadOptions {
  roofSnowLoad: number;
  guardDistance: number;
  slope: number;
}

export function calculateLineLoadPerMeter(options: LineLoadOptions): number {
  if (options.guardDistance <= 0 || options.slope <= 0) {
    return 0;
  }

  const angle = options.slope * DEG_TO_RAD;
  const load = options.roofSnowLoad * options.guardDistance * Math.sin(angle);
  return round(load);
}

export function calculateHolderSpacing(
  lineLoadPerRow: number,
  holderCapacity: number,
): number {
  if (lineLoadPerRow <= 0 || holderCapacity <= 0) {
    return 0;
  }

  return round(holderCapacity / lineLoadPerRow);
}

export function calculateSurface(surface: RoofSurface): SurfaceCalculation {
  const autoGroundSnowLoad = calculateGroundSnowLoad(surface.zone, {
    altitude: surface.altitude ?? undefined,
    exceptionalMultiplier: surface.additionalFactor || 1,
  });

  const groundSnowLoad =
    surface.overrides.groundSnowLoad && surface.manual.groundSnowLoad != null
      ? round(surface.manual.groundSnowLoad)
      : autoGroundSnowLoad;

  const roofSnowLoad = calculateRoofSnowLoad({
    groundSnowLoad,
    shapeCoefficient: surface.shapeCoefficient,
    exposureCoefficient: surface.exposureCoefficient,
    thermalCoefficient: surface.thermalCoefficient,
    additionalFactor: surface.additionalFactor,
  });

  const autoRoofSnowLoad = roofSnowLoad;

  const finalRoofSnowLoad =
    surface.overrides.roofSnowLoad && surface.manual.roofSnowLoad != null
      ? round(surface.manual.roofSnowLoad)
      : autoRoofSnowLoad;

  const autoLineLoadPerMeter = calculateLineLoadPerMeter({
    roofSnowLoad: finalRoofSnowLoad,
    guardDistance: surface.guardDistance,
    slope: surface.slope,
  });

  const lineLoadPerMeter =
    surface.overrides.lineLoad && surface.manual.lineLoad != null
      ? round(surface.manual.lineLoad)
      : autoLineLoadPerMeter;

  const totalLineLoad = round(lineLoadPerMeter * surface.surfaceWidth);

  const guardRows = surface.guardRows || DEFAULT_GUARD_ROWS;
  const lineLoadPerRow =
    guardRows > 0 ? round(lineLoadPerMeter / guardRows) : lineLoadPerMeter;

  const holderCapacity = surface.holderCapacity || DEFAULT_HOLDER_CAPACITY;
  const autoHolderSpacing = calculateHolderSpacing(
    lineLoadPerRow,
    holderCapacity,
  );

  const recommendedHolderSpacing =
    surface.overrides.holderSpacing && surface.manual.holderSpacing != null
      ? round(surface.manual.holderSpacing)
      : autoHolderSpacing;

  const roofCapacity = surface.roofCapacity != null ? surface.roofCapacity : null;
  const capacityMargin =
    roofCapacity != null ? round(roofCapacity - finalRoofSnowLoad) : null;
  const capacityRatio =
    roofCapacity != null && finalRoofSnowLoad > 0
      ? round(roofCapacity / finalRoofSnowLoad, 2)
      : null;

  const lineLoadAtCapacity =
    roofCapacity != null
      ? round(
          roofCapacity *
            surface.guardDistance *
            Math.sin((surface.slope || 0) * DEG_TO_RAD),
        )
      : null;

  const lineLoadPerRowAtCapacity =
    lineLoadAtCapacity != null && guardRows > 0
      ? round(lineLoadAtCapacity / guardRows)
      : null;

  const spacingAtCapacity =
    lineLoadPerRowAtCapacity != null && holderCapacity > 0
      ? round(holderCapacity / lineLoadPerRowAtCapacity)
      : null;

  const warnings: string[] = [];

  const zone = surface.zone ? SNOW_LOAD_ZONES[surface.zone] : undefined;
  if (surface.zone && zone && surface.altitude && surface.altitude > zone.maxAltitude) {
    warnings.push(
      `Gelände-Höhe (${surface.altitude} m) überschreitet die Tabellenwerte. Bitte prüfen Sie Sonderregelungen.`,
    );
  }

  if (!surface.zone) {
    warnings.push('Keine Schneelastzone hinterlegt.');
  }

  if (!surface.altitude && surface.altitude !== 0) {
    warnings.push('Gelände-Höhe fehlt.');
  }

  if (surface.guardDistance <= 0) {
    warnings.push('Der Abstand zwischen Schneefang und First muss größer als 0 sein.');
  }

  if (surface.slope <= 0) {
    warnings.push('Die Dachneigung muss größer als 0° sein.');
  }

  if (recommendedHolderSpacing > 1.5) {
    warnings.push(
      `Der errechnete Halterabstand von ${recommendedHolderSpacing.toFixed(
        2,
      )} m überschreitet übliche Empfehlungen. Bitte prüfen.`,
    );
  }

  if (recommendedHolderSpacing > 1) {
    warnings.push(
      `Halterabstand ${recommendedHolderSpacing.toFixed(
        2,
      )} m liegt über 1,00 m. Vgl. ZVDH Fachregeln Schneefangeinrichtungen (https://www.zvdh.de/service/fachregeln) und Braas Schneefangberechnung 2023 (https://www.bmi.de/content/dam/bmi/Website/Redakteure/Downloads/Braas/Braas-Schneefangberechnung.pdf), die ≤ 0,80–1,00 m empfehlen.`,
    );
  }

  if (lineLoadPerMeter === 0) {
    warnings.push('Linienlast konnte nicht berechnet werden (prüfen Sie Eingaben).');
  }

  if (roofCapacity != null && capacityRatio != null && capacityRatio <= 1) {
    warnings.push(
      `Die eingegebene Dachflächenlast ${roofCapacity.toFixed(
        2,
      )} kN/m² reicht nicht aus, um die aktuelle Schneelast ${finalRoofSnowLoad.toFixed(
        2,
      )} kN/m² aufzunehmen. Bitte Räumkonzept oder Schneefangdimensionierung prüfen.`,
    );
  }

  return {
    groundSnowLoad,
    roofSnowLoad: finalRoofSnowLoad,
    lineLoadPerMeter,
    totalLineLoad,
    lineLoadPerRow,
    recommendedHolderSpacing,
    auto: {
      groundSnowLoad: autoGroundSnowLoad,
      roofSnowLoad: autoRoofSnowLoad,
      lineLoadPerMeter: autoLineLoadPerMeter,
      recommendedHolderSpacing: autoHolderSpacing,
    },
    derivation: {
      roofSnowLoad: {
        groundSnowLoad,
        shapeCoefficient: surface.shapeCoefficient ?? DEFAULT_SHAPE_COEFFICIENT,
        exposureCoefficient: surface.exposureCoefficient ?? DEFAULT_EXPOSURE_COEFFICIENT,
        thermalCoefficient: surface.thermalCoefficient ?? DEFAULT_THERMAL_COEFFICIENT,
        additionalFactor: surface.additionalFactor ?? DEFAULT_ADDITIONAL_FACTOR,
      },
      lineLoad: {
        roofSnowLoad: finalRoofSnowLoad,
        guardDistance: surface.guardDistance,
        slopeDeg: surface.slope,
        slopeRad: surface.slope * DEG_TO_RAD,
      },
      holderSpacing: {
        lineLoadPerRow,
        guardRows,
        holderCapacity,
      },
    },
    failSafe: {
      roofCapacity,
      capacityMargin,
      capacityRatio,
      lineLoadAtCapacity,
      holderLimitPerRow: lineLoadPerRowAtCapacity,
      spacingAtCapacity,
    },
    warnings,
  };
}

function round(value: number, digits = 3): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

