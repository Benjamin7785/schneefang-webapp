import { useEffect, useMemo, useState } from 'react';
import { SnowLoadZoneId } from '../domain/types';

interface ZoneEntry {
  state: string;
  district: string;
  municipality: string;
  zone: SnowLoadZoneId;
}

interface ZoneLookupProps {
  municipality?: string | null;
  district?: string | null;
  state?: string | null;
  onSelect: (zone: SnowLoadZoneId) => void;
}

export function ZoneLookup({ municipality, district, state, onSelect }: ZoneLookupProps) {
  const [data, setData] = useState<ZoneEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/data/snow-load-zones.sample.json')
      .then((response) => response.json())
      .then((json) => {
        if (Array.isArray(json.zones)) {
          setData(json.zones);
        }
      })
      .catch(() =>
        setError(
          'Zonentabelle konnte nicht geladen werden. Bitte prüfen Sie die Datenquelle im Ordner public/data.',
        ),
      );
  }, []);

  const suggestions = useMemo(() => {
    if (data.length === 0) {
      return [];
    }

    const filtered = data.filter((entry) => {
      const matchesState = state
        ? entry.state.toLowerCase().includes(state.toLowerCase())
        : true;
      const matchesDistrict = district
        ? entry.district.toLowerCase().includes(district.toLowerCase())
        : true;
      const matchesMunicipality = municipality
        ? entry.municipality.toLowerCase().includes(municipality.toLowerCase())
        : true;
      return matchesState && matchesDistrict && matchesMunicipality;
    });

    return filtered.slice(0, 5);
  }, [data, state, district, municipality]);

  if (error) {
    return <p className="zone-lookup__error">{error}</p>;
  }

  if (data.length === 0) {
    return (
      <p className="zone-lookup__hint">
        Lade DIBt-Zuordnung … Hinterlege die vollständige Liste als <code>snow-load-zones.json</code>, um mehr Treffer zu erhalten.
      </p>
    );
  }

  if (suggestions.length === 0) {
    return (
      <p className="zone-lookup__hint">
        Keine direkten Treffer. Verfeinere PLZ, Ort oder Landkreis oder nutze die manuelle Eingabe.
      </p>
    );
  }

  return (
    <div className="zone-lookup">
      <p className="zone-lookup__title">Mögliche Zuordnungen (DIBt)</p>
      <ul className="zone-lookup__list">
        {suggestions.map((entry) => (
          <li key={`${entry.state}-${entry.district}-${entry.municipality}`}>
            <button className="zone-lookup__item" onClick={() => onSelect(entry.zone)}>
              <span>
                {entry.municipality}, {entry.district}
              </span>
              <span className="zone-lookup__badge">{entry.zone}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="zone-lookup__footnote">
        Quelle: DIBt, Zuordnung Schneelastzonen (07.02.2023). Für vollständige Abdeckung bitte Originaldaten importieren.
      </p>
    </div>
  );
}

