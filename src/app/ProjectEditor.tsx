import { ReactNode, useMemo } from 'react';
import { Tooltip } from '../components/Tooltip';
import { calculateSurface } from '../domain/snowLoad';
import { validateProject } from '../domain/validation';
import { SurfaceWithResult } from '../domain/types';
import { exportProjectToPdf } from '../utils/pdf';
import { useProjectStore } from '../state/projectStore';
import { SurfaceCard } from './SurfaceCard';

interface ProjectEditorProps {
  projectId: string;
}

export function ProjectEditor({ projectId }: ProjectEditorProps) {
  const project = useProjectStore((state) =>
    state.projects.find((entry) => entry.id === projectId),
  );
  const updateLocation = useProjectStore((state) => state.updateProjectLocation);
  const setAltitude = useProjectStore((state) => state.setProjectAltitude);
  const setNotes = useProjectStore((state) => state.setProjectNotes);
  const addSurface = useProjectStore((state) => state.addSurface);

  const surfacesWithResults: SurfaceWithResult[] = useMemo(() => {
    if (!project) {
      return [];
    }

    return project.surfaces.map((surface) => ({
      surface,
      result: calculateSurface(surface),
    }));
  }, [project]);

  const validationMessages = useMemo(() => {
    if (!project) {
      return [];
    }

    const projectIssues = validateProject(project);
    const surfaceWarnings = surfacesWithResults.flatMap((entry) => entry.result.warnings);
    const merged = [...projectIssues, ...surfaceWarnings];

    return Array.from(new Set(merged));
  }, [project, surfacesWithResults]);

  if (!project) {
    return <p>Projekt nicht gefunden.</p>;
  }

  const handleExport = async () => {
    await exportProjectToPdf(project, surfacesWithResults);
  };

  return (
    <div className="project">
      <section className="card">
        <header className="card__header">
          <h2>Projektinformationen</h2>
        </header>
        <div className="project__grid">
          <LabelledField
            label="Projektname"
            tooltip="Interner Projektname für den Report. Er erscheint auf dem Deckblatt und in der Kopfzeile."
          >
            <input
              type="text"
              value={project.location.projectName}
              onChange={(event) =>
                updateLocation({ projectName: event.target.value })
              }
            />
          </LabelledField>

          <LabelledField
            label="Adresse"
            tooltip="Straße und Hausnummer des Projekts. Hilft bei der eindeutigen Zuordnung im Report."
          >
            <input
              type="text"
              value={project.location.address ?? ''}
              onChange={(event) => updateLocation({ address: event.target.value })}
            />
          </LabelledField>

          <LabelledField
            label="PLZ"
            tooltip="Postleitzahl für die spätere Zuordnung zur Schneelastzone (DIBt-Daten) und Dokumentation."
          >
            <input
              type="text"
              value={project.location.postalCode ?? ''}
              onChange={(event) => updateLocation({ postalCode: event.target.value })}
            />
          </LabelledField>

          <LabelledField
            label="Ort"
            tooltip="Gemeinde oder Stadt. Wird mit der DIBt-Zonentabelle abgeglichen und im Report ausgegeben."
          >
            <input
              type="text"
              value={project.location.municipality ?? ''}
              onChange={(event) => updateLocation({ municipality: event.target.value })}
            />
          </LabelledField>

          <LabelledField
            label="Landkreis"
            tooltip="Verwaltungsbezirk laut DIBt-Zuordnungsliste. Relevant, falls mehrere Gemeinden die gleiche PLZ teilen."
          >
            <input
              type="text"
              value={project.location.district ?? ''}
              onChange={(event) => updateLocation({ district: event.target.value })}
            />
          </LabelledField>

          <LabelledField
            label="Bundesland"
            tooltip="Bundesland dient der Dokumentation und erleichtert die Zuordnung von Sonderregelungen."
          >
            <input
              type="text"
              value={project.location.federalState ?? ''}
              onChange={(event) =>
                updateLocation({ federalState: event.target.value })
              }
            />
          </LabelledField>

          <LabelledField
            label="Gelände-Höhe über NN (m)"
            tooltip="Gelände-Höhe nach amtlicher Karte oder DGM. Für die Altitudenkorrektur gemäß DIN EN 1991-1-3/NA erforderlich."
          >
            <input
              type="number"
              inputMode="decimal"
              value={project.altitude ?? ''}
              onChange={(event) => {
                const value = event.target.value;
                setAltitude(value === '' ? null : Number(value));
              }}
            />
          </LabelledField>

          <LabelledField
            label="Projekt-Notizen"
            tooltip="Platz für zusätzliche Hinweise, z. B. besondere Dachaufbauten, bestehende Systeme oder Prüfvermerke."
            fullWidth
          >
            <textarea
              value={project.notes ?? ''}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
            />
          </LabelledField>
        </div>
      </section>

      <section className="card">
        <header className="card__header card__header--actions">
          <div>
            <h2>Dachflächen</h2>
            <p>Füge Dachflächen hinzu, passe Geometrie und Faktoren an und prüfe die Auslegung live.</p>
          </div>
          <div className="card__actions">
            <button className="button" onClick={addSurface}>
              + Dachfläche
            </button>
            <button className="button button--primary" onClick={handleExport}>
              PDF-Report
            </button>
          </div>
        </header>

        <div className="surface-list">
          {surfacesWithResults.map((entry, index) => (
            <SurfaceCard
              key={entry.surface.id}
              surface={entry.surface}
              result={entry.result}
              index={index + 1}
              location={project.location}
            />
          ))}
        </div>
      </section>

      <section className="card">
        <header className="card__header">
          <h2>Validierung</h2>
        </header>
        {validationMessages.length === 0 ? (
          <p className="validation validation--success">
            ✔︎ Keine offenen Hinweise. Eingaben wirken konsistent.
          </p>
        ) : (
          <ul className="validation validation--issues">
            {validationMessages.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
        <p className="validation__hint">
          Prüfe die Hinweise insbesondere bei manuellen Übersteuerungen. Die Verantwortung für die
          finale statische Bewertung liegt beim Anwender.
        </p>
      </section>
    </div>
  );
}

interface LabelledFieldProps {
  label: string;
  tooltip: string;
  children: ReactNode;
  fullWidth?: boolean;
}

function LabelledField({ label, tooltip, children, fullWidth = false }: LabelledFieldProps) {
  return (
    <label className={fullWidth ? 'field field--full' : 'field'}>
      <span className="field__label">
        {label}
        <Tooltip content={tooltip} />
      </span>
      {children}
    </label>
  );
}

