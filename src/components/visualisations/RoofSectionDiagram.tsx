import { memo } from 'react';
import { RoofSectionVisualization } from '../../domain/visualization';

interface RoofSectionDiagramProps {
  data: RoofSectionVisualization;
}

const WIDTH = 360;
const HEIGHT = 220;
const PADDING = 42;

export const RoofSectionDiagram = memo(function RoofSectionDiagram({ data }: RoofSectionDiagramProps) {
  const span = Math.max(data.guardDistanceVisual || 1, 1);
  const width = WIDTH - PADDING * 2;
  const scale = width / span;

  const baseHeight = Math.max(data.heightDifference * scale, 70);
  const snowDepth = Math.max(data.snowThickness * scale, 16);

  const eave = { x: PADDING, y: HEIGHT - PADDING };
  const ridge = { x: WIDTH - PADDING, y: eave.y - baseHeight };

  const dx = ridge.x - eave.x;
  const dy = ridge.y - eave.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;

  const roofThickness = 10;
  const eaveTop = { x: eave.x + px * roofThickness, y: eave.y + py * roofThickness };
  const ridgeTop = { x: ridge.x + px * roofThickness, y: ridge.y + py * roofThickness };
  // Schneepaket liegt OBEN auf dem Dach - verschieben in entgegengesetzte Richtung (negativ)
  const eaveSnow = { x: eaveTop.x - px * snowDepth, y: eaveTop.y - py * snowDepth };
  const ridgeSnow = { x: ridgeTop.x - px * snowDepth, y: ridgeTop.y - py * snowDepth };

  const guardRows = Math.max(data.guardRows, 1);

  const railStart = { x: eave.x + px * 8, y: eave.y - 16 };
  const railEnd = { x: ridge.x - 18, y: ridge.y - 12 };

  const fsStart = { x: ridge.x - ux * 40, y: ridge.y - uy * 40 };
  const fsEnd = { x: fsStart.x - ux * 90, y: fsStart.y - uy * 90 };

  const rdStart = railStart;
  const rdEnd = { x: railStart.x, y: railStart.y - 70 };

  return (
    <svg className="diagram diagram--section" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img">
      <title>Seitenschnitt Dach</title>
      <defs>
        <marker id="dim-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="diagram__dimension-arrow" />
        </marker>
        <marker id="force-arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 z" className="diagram__force-arrow-head" />
        </marker>
      </defs>

      <polygon
        points={`${eave.x},${eave.y} ${ridge.x},${ridge.y} ${ridgeTop.x},${ridgeTop.y} ${eaveTop.x},${eaveTop.y}`}
        className="diagram__roof"
      />
      <polygon
        points={`${eaveTop.x},${eaveTop.y} ${ridgeTop.x},${ridgeTop.y} ${ridgeSnow.x},${ridgeSnow.y} ${eaveSnow.x},${eaveSnow.y}`}
        className="diagram__snow"
      />

      <line x1={railStart.x} y1={railStart.y} x2={railEnd.x} y2={railEnd.y} className="diagram__guard-rail" />
      <line x1={railStart.x} y1={railStart.y} x2={railStart.x} y2={railStart.y + 18} className="diagram__guard-post" />

      {Array.from({ length: guardRows }).map((_, index) => {
        const f = (index + 1) / (guardRows + 1);
        const basePoint = { x: eave.x + dx * f, y: eave.y + dy * f };
        const holder = { x: basePoint.x + px * 14, y: basePoint.y + py * 14 };
        return (
          <g key={index}>
            <line x1={basePoint.x} y1={basePoint.y} x2={holder.x} y2={holder.y} className="diagram__row" />
            <circle cx={holder.x} cy={holder.y} r={3} className="diagram__row-holder" />
          </g>
        );
      })}

      <line x1={PADDING / 2} y1={eave.y + 10} x2={WIDTH - PADDING / 2} y2={eave.y + 10} className="diagram__ground" />

      <line
        x1={eave.x}
        y1={eave.y + 24}
        x2={ridge.x}
        y2={ridge.y + 24}
        className="diagram__dimension"
        markerStart="url(#dim-arrow)"
        markerEnd="url(#dim-arrow)"
      />
      <text className="diagram__dimension-text" x={(eave.x + ridge.x) / 2} y={eave.y + 40}>
        b = {formatNumber(data.guardDistance)} m
      </text>

      <line
        x1={fsStart.x}
        y1={fsStart.y}
        x2={fsEnd.x}
        y2={fsEnd.y}
        className="diagram__force"
        markerEnd="url(#force-arrow)"
      />
      <text className="diagram__force-label" x={fsEnd.x - 6} y={fsEnd.y - 8}>
        Fₛ
      </text>

      <line
        x1={rdStart.x}
        y1={rdStart.y}
        x2={rdEnd.x}
        y2={rdEnd.y}
        className="diagram__force--reaction"
        markerEnd="url(#force-arrow)"
      />
      <text className="diagram__force-label" x={rdEnd.x + 10} y={rdEnd.y}>
        R<sub>d</sub>
      </text>

      <text className="diagram__angle-label" x={(eave.x + ridge.x) / 2} y={ridge.y - 12}>
        α = {formatNumber(data.slopeDeg)}°
      </text>
      <text className="diagram__callout" x={ridgeSnow.x + 12} y={(ridgeSnow.y + ridgeTop.y) / 2}>
        Fₛ = {formatNumber(data.lineLoadPerMeter)} kN/m
      </text>
      <text className="diagram__callout" x={(railStart.x + railEnd.x) / 2} y={railStart.y + 38}>
        a = {formatNumber(data.holderSpacing)} m
      </text>
    </svg>
  );
});

function formatNumber(value: number): string {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(value);
}

