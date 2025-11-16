interface LegendItem {
  type: 'fill' | 'line';
  label: string;
  marker: string;
}

const SECTION_ITEMS: LegendItem[] = [
  { type: 'fill', label: 'Dachfläche', marker: 'roof' },
  { type: 'fill', label: 'Schneebelastung', marker: 'snow' },
  { type: 'line', label: 'Schneefang / Halter', marker: 'guard' },
  { type: 'line', label: 'Kraftvektoren', marker: 'force' },
];

const PLAN_ITEMS: LegendItem[] = [
  { type: 'fill', label: 'Dachfläche', marker: 'roof' },
  { type: 'fill', label: 'Reihe mit Haltern', marker: 'row' },
  { type: 'line', label: 'Schneefanglinie', marker: 'guard' },
];

interface SurfaceDiagramLegendProps {
  variant: 'section' | 'plan';
}

export function SurfaceDiagramLegend({ variant }: SurfaceDiagramLegendProps) {
  const items = variant === 'section' ? SECTION_ITEMS : PLAN_ITEMS;

  return (
    <ul className="diagram-legend">
      {items.map((item) => (
        <li key={item.label} className="diagram-legend__item">
          <span
            className={`diagram-legend__marker diagram-legend__marker--${item.type} diagram-legend__marker--${item.marker}`}
          />
          <span className="diagram-legend__label">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

