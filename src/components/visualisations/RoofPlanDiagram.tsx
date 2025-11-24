import { memo } from 'react';
import { RoofPlanVisualization } from '../../domain/visualization';

interface RoofPlanDiagramProps {
  data: RoofPlanVisualization;
}

const WIDTH = 360;
const HEIGHT = 200;
const PADDING = 36;

export const RoofPlanDiagram = memo(function RoofPlanDiagram({ data }: RoofPlanDiagramProps) {
  const width = WIDTH - PADDING * 2;
  const height = HEIGHT - PADDING * 2;

  const scaleX = width / Math.max(data.width, 1);
  const scaleY = height / Math.max(data.length, 1);
  const scale = Math.min(scaleX, scaleY);

  const roofWidth = data.width * scale;
  const roofLength = data.length * scale;
  const offsetX = (WIDTH - roofWidth) / 2;
  const offsetY = (HEIGHT - roofLength) / 2;

  const holderCount = Math.max(Math.min(Math.round(data.width / data.holderSpacing) + 1, 14), 2);
  const holderSpacingPx = roofWidth / (holderCount - 1);
  // Halterreihen liegen im unteren Bereich des Daches (Traufe)
  const rowY = offsetY + roofLength - 18;

  return (
    <svg className="diagram diagram--plan" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img">
      <title>Draufsicht Dach</title>
      <defs>
        <marker id="plan-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="diagram__dimension-arrow" />
        </marker>
      </defs>

      <rect x={offsetX} y={offsetY} width={roofWidth} height={roofLength} className="diagram__roof" />

      <rect
        x={offsetX}
        y={rowY - 8}
        width={roofWidth}
        height={16}
        className="diagram__row-plan"
      />
      <line
        x1={offsetX}
        y1={rowY}
        x2={offsetX + roofWidth}
        y2={rowY}
        className="diagram__guard-rail"
      />
      {Array.from({ length: holderCount }).map((_, index) => {
        const cx = offsetX + holderSpacingPx * index;
        return <circle key={index} cx={cx} cy={rowY} r={3} className="diagram__row-holder" />;
      })}

      <line
        x1={offsetX}
        y1={offsetY - 14}
        x2={offsetX + roofWidth}
        y2={offsetY - 14}
        className="diagram__dimension"
        markerStart="url(#plan-arrow)"
        markerEnd="url(#plan-arrow)"
      />
      <text className="diagram__dimension-text" x={offsetX + roofWidth / 2} y={offsetY - 22}>
        Breite = {formatNumber(data.width)} m
      </text>

      <line
        x1={offsetX - 16}
        y1={offsetY}
        x2={offsetX - 16}
        y2={offsetY + roofLength}
        className="diagram__dimension"
        markerStart="url(#plan-arrow)"
        markerEnd="url(#plan-arrow)"
      />
      <text
        className="diagram__dimension-text"
        x={offsetX - 28}
        y={offsetY + roofLength / 2}
        transform={`rotate(-90 ${offsetX - 28} ${offsetY + roofLength / 2})`}
      >
        Länge = {formatNumber(data.length)} m
      </text>

      <text className="diagram__callout" x={WIDTH / 2} y={HEIGHT - 16}>
        Halterabstand a = {formatNumber(data.holderSpacing)} m
      </text>
    </svg>
  );
});

function formatNumber(value: number): string {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(value);
}

