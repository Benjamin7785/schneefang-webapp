import { RoofSurface, SurfaceCalculation } from './types';

export interface RoofSectionVisualization {
  slopeDeg: number;
  guardDistance: number;
  guardDistanceVisual: number;
  heightDifference: number;
  snowThickness: number;
  lineLoadPerMeter: number;
  holderSpacing: number;
  guardRows: number;
}

export interface RoofPlanVisualization {
  width: number;
  length: number;
  guardRows: number;
  holderSpacing: number;
}

export interface SurfaceVisualization {
  section: RoofSectionVisualization;
  plan: RoofPlanVisualization;
}

export function buildVisualization(surface: RoofSurface, result: SurfaceCalculation): SurfaceVisualization {
  const slopeRad = (surface.slope * Math.PI) / 180;
  const guardDistance = surface.guardDistance > 0 ? surface.guardDistance : 0.5;
  const heightDifference = guardDistance * Math.tan(slopeRad);

  const snowThickness = result.roofSnowLoad > 0 ? normalizeSnowThickness(result.roofSnowLoad) : 0.15;

  const holderSpacing = result.recommendedHolderSpacing > 0 ? result.recommendedHolderSpacing : 0.6;
  const guardRows = Math.max(surface.guardRows || 1, 1);

  return {
    section: {
      slopeDeg: surface.slope,
      guardDistance: surface.guardDistance,
      guardDistanceVisual: guardDistance,
      heightDifference,
      snowThickness,
      lineLoadPerMeter: result.lineLoadPerMeter,
      holderSpacing,
      guardRows,
    },
    plan: {
      width: Math.max(surface.surfaceWidth, 1),
      length: Math.max(surface.surfaceLength, 1),
      guardRows,
      holderSpacing,
    },
  };
}

function normalizeSnowThickness(roofSnowLoad: number): number {
  // Visual thickness scaling: 0.2 m per kN/m², clamped between 0.15 m and 0.6 m.
  const thickness = roofSnowLoad * 0.2;
  return Math.min(Math.max(thickness, 0.15), 0.6);
}

