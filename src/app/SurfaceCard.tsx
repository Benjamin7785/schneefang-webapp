import clsx from 'clsx';
import { useMemo } from 'react';
import { Tooltip } from '../components/Tooltip';
import { RoofSectionDiagram } from '../components/visualisations/RoofSectionDiagram';
import { RoofPlanDiagram } from '../components/visualisations/RoofPlanDiagram';
import { SurfaceDiagramLegend } from '../components/visualisations/SurfaceDiagramLegend';
import { LocationInfo, SurfaceCalculation, RoofSurface } from '../domain/types';
import { SNOW_LOAD_ZONES } from '../domain/constants';
import { buildVisualization } from '../domain/visualization';
import { useProjectStore } from '../state/projectStore';
import { ZoneLookup } from './ZoneLookup';

interface SurfaceCardProps {
  surface: RoofSurface;
  result: SurfaceCalculation;
  index: number;
  location: LocationInfo;
}

export function SurfaceCard({ surface, result, index, location }: SurfaceCardProps) {
  const updateSurface = useProjectStore((state) => state.updateSurface);
  const updateSurfaceManual = useProjectStore((state) => state.updateSurfaceManual);
  const setOverride = useProjectStore((state) => state.setOverride);
  const removeSurface = useProjectStore((state) => state.removeSurface);
  const duplicateSurface = useProjectStore((state) => state.duplicateSurface);

  const handleNumberChange = (
    field: keyof Omit<RoofSurface, 'manual' | 'overrides'>,
    value: string,
    allowNull = false,
  ) => {
    if (allowNull && value === '') {
      updateSurface(surface.id, { [field]: null } as Partial<RoofSurface>);
      return;
    }

    const parsed = Number(value);
    updateSurface(surface.id, { [field]: Number.isFinite(parsed) ? parsed : 0 } as Partial<RoofSurface>);
  };

  const handleManualChange = (
    key: keyof RoofSurface['manual'],
    value: string,
  ) => {
    if (value === '') {
      updateSurfaceManual(surface.id, key, null);
      return;
    }

    const parsed = Number(value);
    updateSurfaceManual(surface.id, key, Number.isFinite(parsed) ? parsed : null);
  };

  const handleToggleOverride = (key: keyof RoofSurface['overrides'], checked: boolean) => {
    setOverride(surface.id, key, checked);
    if (!checked) {
      updateSurfaceManual(surface.id, key as keyof RoofSurface['manual'], null);
    }
  };

  const handleRemove = () => {
    const confirmed = window.confirm(
      `Dachfläche "${surface.name}" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`,
    );
    if (confirmed) {
      removeSurface(surface.id);
    }
  };

  const visualization = useMemo(
    () => buildVisualization(surface, result),
    [surface, result],
  );

  const typicalBaseLoads = Object.entries(SNOW_LOAD_ZONES)
    .map(([id, zone]) => `Zone ${id}: ${formatNumber(zone.baseLoad)} kN/m²`)
    .join(' · ');

  const zoneBaseLoad =
    surface.zone && SNOW_LOAD_ZONES[surface.zone]
      ? SNOW_LOAD_ZONES[surface.zone].baseLoad
      : undefined;

  return (
    <article className="surface-card">
      <header className="surface-card__header">
        <div>
          <span className="surface-card__index">#{index}</span>
          <input
            className="surface-card__name"
            type="text"
            value={surface.name}
            onChange={(event) => updateSurface(surface.id, { name: event.target.value })}
          />
        </div>
        <div className="surface-card__header-actions">
          <button className="button" onClick={() => duplicateSurface(surface.id)}>
            Duplizieren
          </button>
          <button className="button button--ghost" onClick={handleRemove}>
            Entfernen
          </button>
        </div>
      </header>

      <div className="surface-card__grid">
        <Field label="Schneelastzone" tooltip="Zuordnung gemäß DIBt-Verwaltungsgrenzen (xlsx). Bei Abweichungen kann die Zone manuell überschrieben werden.">
          <select
            value={surface.zone}
            onChange={(event) =>
              updateSurface(surface.id, { zone: event.target.value as RoofSurface['zone'] })
            }
          >
            <option value="">– auswählen –</option>
            <option value="1">Zone 1</option>
            <option value="1a">Zone 1a</option>
            <option value="2">Zone 2</option>
            <option value="2a">Zone 2a</option>
            <option value="3">Zone 3</option>
          </select>
          <ZoneLookup
            municipality={location.municipality}
            district={location.district}
            state={location.federalState}
            onSelect={(zone) => updateSurface(surface.id, { zone })}
          />
        </Field>

        <Field
          label="Gelände-Höhe (m)"
          tooltip="Höhe über Normalnull am Gebäude. Dient der Altitudenkorrektur nach DIN EN 1991-1-3/NA, Tabelle NA.3."
        >
          <input
            type="number"
            inputMode="decimal"
            value={surface.altitude ?? ''}
            onChange={(event) => handleNumberChange('altitude', event.target.value, true)}
          />
        </Field>

        <Field
          label="Zusatzfaktor ψ"
          tooltip="Multiplikator für außergewöhnliche Einwirkungen (z. B. Norddeutsches Tiefland). Standardwert 1,00; erhöhe bei behördlich angeordneten zusätzlichen Lasten."
        >
          <input
            type="number"
            step="0.05"
            min="0"
            value={surface.additionalFactor}
            onChange={(event) => handleNumberChange('additionalFactor', event.target.value)}
          />
        </Field>

        <Field
          label="Dachneigung (°)"
          tooltip="Winkel zwischen Dachfläche und Horizontalen. Für Schneefangeinrichtungen ist μ = 0,8 anzusetzen, da ein Abgleiten verhindert wird."
        >
          <input
            type="number"
            min="0"
            max="90"
            value={surface.slope}
            onChange={(event) => handleNumberChange('slope', event.target.value)}
          />
        </Field>

        <Field
          label="Abstand Schneefang–First (m)"
          tooltip="Horizontaler Abstand b zwischen Schneefang und First. Wirkungslänge für die Linienlast nach Fs = s_i · b · sin α."
        >
          <input
            type="number"
            min="0"
            step="0.1"
            value={surface.guardDistance}
            onChange={(event) => handleNumberChange('guardDistance', event.target.value)}
          />
        </Field>

        <Field
          label="Dachbreite Traufe (m)"
          tooltip="Auskragende Länge der Schneefanganlage entlang der Traufe. Dient der Gesamtlastberechnung."
        >
          <input
            type="number"
            min="0"
            step="0.1"
            value={surface.surfaceWidth}
            onChange={(event) => handleNumberChange('surfaceWidth', event.target.value)}
          />
        </Field>

        <Field
          label="Dachlänge Richtung First (m)"
          tooltip="Projektion der Dachfläche in Richtung First. Wird zur Dokumentation und für spätere Erweiterungen genutzt."
        >
          <input
            type="number"
            min="0"
            step="0.1"
            value={surface.surfaceLength}
            onChange={(event) => handleNumberChange('surfaceLength', event.target.value)}
          />
        </Field>

        <Field
          label="Formbeiwert μ"
          tooltip="Vorgabe nach DIN EN 1991-1-3/NA Tab. NA.5. Für geneigte Dächer mit Schneefang konservativ mit 0,8 anzusetzen."
        >
          <input
            type="number"
            min="0"
            step="0.05"
            value={surface.shapeCoefficient}
            onChange={(event) => handleNumberChange('shapeCoefficient', event.target.value)}
          />
        </Field>

        <Field
          label="Expositionsfaktor C_e"
          tooltip="Beurteilt die Windanströmung (Kategorie III = 1,0). Erhöhe den Faktor bei windgeschützten Lagen, reduziere in exponierter Lage gem. NA.B."
        >
          <input
            type="number"
            min="0"
            step="0.05"
            value={surface.exposureCoefficient}
            onChange={(event) => handleNumberChange('exposureCoefficient', event.target.value)}
          />
        </Field>

        <Field
          label="Thermischer Faktor C_t"
          tooltip="Berücksichtigt Dachwärmeverluste. 1,0 für kalte Dächer, ≤ 0,8 bei beheizten Hallen (vgl. DIN EN 1991-1-3/NA C.3)."
        >
          <input
            type="number"
            min="0"
            step="0.05"
            value={surface.thermalCoefficient}
            onChange={(event) => handleNumberChange('thermalCoefficient', event.target.value)}
          />
        </Field>

        <Field
          label="Reihen Schneefangsystem"
          tooltip="Anzahl der übereinander angeordneten Schneefangreihen. Die Linienlast verteilt sich gleichmäßig auf die Reihen."
        >
          <input
            type="number"
            min="1"
            step="1"
            value={surface.guardRows}
            onChange={(event) => handleNumberChange('guardRows', event.target.value)}
          />
        </Field>

        <Field
          label="Tragfähigkeit je Halter (kN)"
          tooltip="Bemessungswiderstand eines Schneefanghalters oder einer Pfanne laut Hersteller bzw. Prüfzeugnis."
        >
          <input
            type="number"
            min="0"
            step="0.1"
            value={surface.holderCapacity}
            onChange={(event) => handleNumberChange('holderCapacity', event.target.value)}
          />
        </Field>

        <Field
          label="Zulässige Dachflächenlast (kN/m²)"
          tooltip="Optionaler Nachweiswert aus der Gebäudestatik. Dient dazu abzuschätzen, ob der Schneefang vor dem Dach versagen soll."
        >
          <input
            type="number"
            min="0"
            step="0.05"
            value={surface.roofCapacity ?? ''}
            onChange={(event) => handleNumberChange('roofCapacity', event.target.value, true)}
            placeholder="z. B. 1,20"
          />
        </Field>

        <Field
          label="Anmerkungen"
          tooltip="Optional: spezielle Details zur Dachfläche, z. B. Gauben, Durchdringungen oder vorhandene Systeme."
          fullWidth
        >
          <textarea
            rows={2}
            value={surface.notes ?? ''}
            onChange={(event) => updateSurface(surface.id, { notes: event.target.value })}
          />
        </Field>
      </div>

      <section className="surface-card__results">
        <ResultField
          label="Bodenschneelast sₖ (kN/m²)"
          tooltip="Berechnet aus Schneelastzone, Höhenlage und Zusatzfaktor nach DIN EN 1991-1-3/NA. Grundlage für alle weiteren Nachweise."
          value={result.groundSnowLoad}
          autoValue={result.auto.groundSnowLoad}
          override={surface.overrides.groundSnowLoad}
          manualValue={surface.manual.groundSnowLoad ?? null}
          onToggle={(checked) => handleToggleOverride('groundSnowLoad', checked)}
          onChange={(value) => handleManualChange('groundSnowLoad', value)}
          hint={`Übliche Bemessungsgrundlagen: ${typicalBaseLoads}. ${
            zoneBaseLoad
              ? `Aktuelle Auswahl Zone ${surface.zone}: Basis ${formatNumber(zoneBaseLoad)} kN/m² (vor Höhenkorrektur).`
              : 'Bitte Zone auswählen oder manuell eingeben.'
          }`}
        />

        <ResultField
          label="Dachschneelast sᵢ (kN/m²)"
          tooltip="Produkt aus Bodenschneelast, Formbeiwert μ, Expositionsfaktor C_e und thermischem Faktor C_t."
          value={result.roofSnowLoad}
          autoValue={result.auto.roofSnowLoad}
          override={surface.overrides.roofSnowLoad}
          manualValue={surface.manual.roofSnowLoad ?? null}
          onToggle={(checked) => handleToggleOverride('roofSnowLoad', checked)}
          onChange={(value) => handleManualChange('roofSnowLoad', value)}
        />

        <ResultField
          label="Linienlast Fₛ (kN/m)"
          tooltip="Linienlast am Schneefang gemäß Fs = sᵢ · b · sin α (vgl. Bubiza-Beispiel & THA-Bemessung)."
          value={result.lineLoadPerMeter}
          autoValue={result.auto.lineLoadPerMeter}
          override={surface.overrides.lineLoad}
          manualValue={surface.manual.lineLoad ?? null}
          onToggle={(checked) => handleToggleOverride('lineLoad', checked)}
          onChange={(value) => handleManualChange('lineLoad', value)}
        />

        <ResultField
          label="Empfohlener Halterabstand (m)"
          tooltip="Abstand je Halter aus Tragfähigkeit / Linienlast je Reihe. Vergleich mit Herstellerangaben zwingend erforderlich."
          value={result.recommendedHolderSpacing}
          autoValue={result.auto.recommendedHolderSpacing}
          override={surface.overrides.holderSpacing}
          manualValue={surface.manual.holderSpacing ?? null}
          onToggle={(checked) => handleToggleOverride('holderSpacing', checked)}
          onChange={(value) => handleManualChange('holderSpacing', value)}
        />

        <div className="result-field result-field--readonly">
          <div className="result-field__header">
            <span>Gesamtlinienlast (kN)</span>
            <Tooltip content="Linienlast mal Trauflänge – wichtig zur Kontrolle der Gesamtkraft auf Unterkonstruktion und Befestigungen." />
          </div>
          <div className="result-field__value">{formatNumber(result.totalLineLoad)}</div>
        </div>

        <div className="result-field result-field--readonly">
          <div className="result-field__header">
            <span>Linienlast je Reihe (kN/m)</span>
            <Tooltip content="Verteilung der Linienlast auf jede Schneefangreihe. Grundlage für die Dimensionierung einzelner Reihen." />
          </div>
          <div className="result-field__value">{formatNumber(result.lineLoadPerRow)}</div>
        </div>
      </section>

      <section className="surface-card__derivation">
        <header className="surface-card__derivation-header">
          <h3>Herleitung Halterabstand</h3>
          <p>
            Die folgenden Schritte zeigen die zugrunde liegende Rechenkette – nicht editierbar, damit
            der Nachweis reproduzierbar bleibt.
          </p>
        </header>
        <ol className="derivation-list">
          <li>
            <strong>Dachschneelast sᵢ</strong>:
            <div className="derivation-list__formula">
              sᵢ = sₖ · μ · C<sub>e</sub> · C<sub>t</sub> · ψ ={' '}
              {formatNumber(result.derivation.roofSnowLoad.groundSnowLoad)} ·{' '}
              {formatNumber(result.derivation.roofSnowLoad.shapeCoefficient)} ·{' '}
              {formatNumber(result.derivation.roofSnowLoad.exposureCoefficient)} ·{' '}
              {formatNumber(result.derivation.roofSnowLoad.thermalCoefficient)} ·{' '}
              {formatNumber(result.derivation.roofSnowLoad.additionalFactor)} ={' '}
              <strong>{formatNumber(result.roofSnowLoad)} kN/m²</strong>
            </div>
            <p className="derivation-list__note">
              Grundlage: DIN EN 1991-1-3/NA, Tab. NA.3 und NA.5; Bubiza-Berechnungsbeispiel bestätigt
              Ansatz μ = 0,8 bei Schneefangsystemen.
            </p>
          </li>
          <li>
            <strong>Linienlast Fₛ</strong>:
            <div className="derivation-list__formula">
              Fₛ = sᵢ · b · sin&nbsp;α = {formatNumber(result.roofSnowLoad)} ·{' '}
              {formatNumber(result.derivation.lineLoad.guardDistance)} · sin(
              {formatNumber(result.derivation.lineLoad.slopeDeg)}°) ={' '}
              <strong>{formatNumber(result.lineLoadPerMeter)} kN/m</strong>
            </div>
            <p className="derivation-list__note">
              Referenz: Bubiza „Schneefangbemessung“ und THA Augsburg (2016) – identische
              Linienlastformel Fs = sᵢ · b · sin α.
            </p>
          </li>
          <li>
            <strong>Halterabstand a</strong>:
            <div className="derivation-list__formula">
              a = R<sub>d</sub> / (Fₛ / n) ={' '}
              {formatNumber(result.derivation.holderSpacing.holderCapacity)} / (
              {formatNumber(result.lineLoadPerMeter)} /{' '}
              {result.derivation.holderSpacing.guardRows}) ={' '}
              <strong>{formatNumber(result.recommendedHolderSpacing)} m</strong>
            </div>
            <p className="derivation-list__note">
              Vergleich: ZVDH Fachregeln Dachziegel/Dachsteine (Kapitel Schneefangeinrichtungen){' '}
              <a
                href="https://www.zvdh.de/service/fachregeln"
                target="_blank"
                rel="noreferrer"
              >
                (ZVDH)
              </a>{' '}
              sowie Herstellerhinweise, z. B. Braas Schneefang-Bemessung (2023){' '}
              <a
                href="https://www.bmi.de/content/dam/bmi/Website/Redakteure/Downloads/Braas/Braas-Schneefangberechnung.pdf"
                target="_blank"
                rel="noreferrer"
              >
                (BMI/Braas)
              </a>{' '}
              nennen Halterabstände ≤ 0,80–1,00&nbsp;m; Ergebnisse darüber werden zusätzlich markiert.
            </p>
          </li>
        </ol>
      </section>

      <section className="surface-card__derivation-text">
        <p>
          Zur Bemessung des Halterabstands wird zunächst die hangabwärts wirkende Linienlast{' '}
          <span className="math">Fₛ</span> als Produkt der Dachschneelast{' '}
          <span className="math">sᵢ</span>, der wirksamen Länge{' '}
          <span className="math">b</span> und des Sinus der Dachneigung{' '}
          <span className="math">α</span> ermittelt (
          <span className="math">Fₛ = sᵢ · b · sin α</span>). Diese Linienlast wird anschließend auf{' '}
          <span className="math">n</span> Schneefangreihen verteilt (
          <span className="math">Fₛ,reihe = Fₛ / n</span>). Der Halterabstand ergibt sich als Quotient
          aus dem Bemessungswiderstand eines Halters{' '}
          <span className="math">R<sub>d</sub></span> und der auf eine Reihe wirkenden Linienlast (
          <span className="math">
            a = R<sub>d</sub> / (Fₛ / n)
          </span>
          ). Wird <span className="math">a</span> überschritten, kann der Schneefang die Last nicht
          mehr sicher übertragen, weshalb die Dimensionierung stets die kleineren Werte aus
          Herstellervorgaben und Nachweisformel heranzieht.
        </p>
      </section>

      <section className="surface-card__visualization">
        <header className="surface-card__visualization-header">
          <h3>Visualisierung Dach &amp; Schneelast</h3>
          <p>
            Schematische Darstellung der Dachgeometrie, Schneebelastung und Schneefangreihen. Nicht
            maßstabsgetreu, aber proportional zu den eingegebenen Maßen.
          </p>
        </header>
        <div className="visualization-grid">
          <div className="visualization-grid__item">
            <h4>Seitenschnitt</h4>
            <RoofSectionDiagram data={visualization.section} />
            <SurfaceDiagramLegend variant="section" />
          </div>
          <div className="visualization-grid__item">
            <h4>Draufsicht</h4>
            <RoofPlanDiagram data={visualization.plan} />
            <SurfaceDiagramLegend variant="plan" />
          </div>
        </div>
      </section>

      <section className="surface-card__failsafe">
        <header className="surface-card__failsafe-header">
          <h3>Fail-Safe Betrachtung Schneefang vs. Dachtragwerk</h3>
          <p>
            Ziel: Der Schneefang soll bei Überlast nachgeben, bevor die Dachkonstruktion versagt. Die
            Eingabe der zulässigen Dachflächenlast (kN/m²) ermöglicht die Bewertung der Reserven.
          </p>
        </header>
        {result.failSafe.roofCapacity == null ? (
          <p className="failsafe-hint">
            Keine Dachlastreserve hinterlegt. Hinterlege einen Wert aus der statischen Berechnung, um
            den Vergleich zu aktivieren (z. B. 1,20 kN/m²).
          </p>
        ) : (
          <div className="failsafe-grid">
            <FailsafeCard
              label="Zulässige Dachflächenlast"
              value={`${formatNumber(result.failSafe.roofCapacity)} kN/m²`}
              description="Bemessungswert aus Gebäudestatik."
            />
            <FailsafeCard
              label="Reserve gegenüber aktueller Schneelast"
              value={
                result.failSafe.capacityMargin != null
                  ? `${formatNumber(result.failSafe.capacityMargin)} kN/m²`
                  : '–'
              }
              description="Positiv = Dach kann zusätzliche Last aufnehmen; negativ = Überlast."
              status={
                result.failSafe.capacityMargin != null && result.failSafe.capacityMargin <= 0
                  ? 'warning'
                  : undefined
              }
            />
            <FailsafeCard
              label="Verhältnis Kapazität / aktueller Schneelast"
              value={
                result.failSafe.capacityRatio != null
                  ? `${result.failSafe.capacityRatio.toFixed(2)}`
                  : '–'
              }
              description="Werte < 1,0 deuten auf unzureichende Dachkapazität hin."
              status={
                result.failSafe.capacityRatio != null && result.failSafe.capacityRatio < 1
                  ? 'warning'
                  : undefined
              }
            />
            <FailsafeCard
              label="Linienlast bei Dachkapazität"
              value={
                result.failSafe.lineLoadAtCapacity != null
                  ? `${formatNumber(result.failSafe.lineLoadAtCapacity)} kN/m`
                  : '–'
              }
              description="Maximaler Rückhaltekraftbedarf, bevor das Dach die Lastgrenze erreicht."
            />
            <FailsafeCard
              label="Grenze je Schneefangreihe"
              value={
                result.failSafe.holderLimitPerRow != null
                  ? `${formatNumber(result.failSafe.holderLimitPerRow)} kN/m`
                  : '–'
              }
              description="Sollte ≥ Haltertragfähigkeit/Abstand liegen, damit der Schneefang vorher versagt."
            />
            <FailsafeCard
              label="Abstand bei dem Halter versagt (Faillimit)"
              value={
                result.failSafe.spacingAtCapacity != null
                  ? `${formatNumber(result.failSafe.spacingAtCapacity)} m`
                  : '–'
              }
              description="Ist der tatsächliche Halterabstand kleiner, verbleibt eine Reserve im Schneefang."
            />
          </div>
        )}
        <p className="failsafe-footnote">
          Grundlage: DIN EN 1991-1-3/NA (Schneelasten) in Kombination mit statischer
          Dachtragfähigkeitsberechnung. Bei Reserven ≤ 0 sollte ein Sicherheitskonzept erwogen werden
          (z. B. Sollbruchstellen, zusätzliche Räumung, Auslegung der Haltertragfähigkeit).
        </p>
      </section>

      <div className="info-banner">
        <strong>Datenbasis:</strong> Schneelastzonen nach DIBt-Verwaltungsgrenzen (Stand 07.02.2023).
        Mehrfach abgesenkte Landeswerte werden durch Aktualisierung der JSON-Tabelle berücksichtigt.
        Typische statische Schneelasten orientieren sich an DIN EN 1991-1-3/NA; bei abweichenden
        Behördenvorgaben bitte manuell übersteuern.
      </div>

      {surface.notes && surface.notes.trim() !== '' ? (
        <p className="surface-card__note">Hinweis: {surface.notes}</p>
      ) : null}
    </article>
  );
}

interface FieldProps {
  label: string;
  tooltip: string;
  children: React.ReactNode;
  fullWidth?: boolean;
}

function Field({ label, tooltip, children, fullWidth = false }: FieldProps) {
  return (
    <label className={clsx('field', fullWidth && 'field--full')}>
      <span className="field__label">
        {label}
        <Tooltip content={tooltip} />
      </span>
      {children}
    </label>
  );
}

interface ResultFieldProps {
  label: string;
  tooltip: string;
  value: number;
  autoValue: number;
  override: boolean;
  manualValue: number | null;
  onToggle: (checked: boolean) => void;
  onChange: (value: string) => void;
  hint?: string;
}

function ResultField({
  label,
  tooltip,
  value,
  autoValue,
  override,
  manualValue,
  onToggle,
  onChange,
  hint,
}: ResultFieldProps) {
  return (
    <div className={clsx('result-field', override && 'result-field--override')}>
      <div className="result-field__header">
        <span>{label}</span>
        <Tooltip content={tooltip} />
      </div>
      <div className="result-field__value">{formatNumber(value)}</div>
      <div className="result-field__controls">
        <label className="switch">
          <input
            type="checkbox"
            checked={override}
            onChange={(event) => onToggle(event.target.checked)}
          />
          <span>Manuell</span>
        </label>
        <input
          type="number"
          step="0.01"
          value={manualValue ?? ''}
          disabled={!override}
          className="result-field__input"
          onChange={(event) => onChange(event.target.value)}
        />
        <span className="result-field__auto">Auto: {formatNumber(autoValue)}</span>
      </div>
      {hint ? <p className="result-field__hint">{hint}</p> : null}
    </div>
  );
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 }).format(value);
}

interface FailsafeCardProps {
  label: string;
  value: string;
  description: string;
  status?: 'warning';
}

function FailsafeCard({ label, value, description, status }: FailsafeCardProps) {
  return (
    <div className={clsx('failsafe-card', status === 'warning' && 'failsafe-card--warning')}>
      <span className="failsafe-card__label">{label}</span>
      <span className="failsafe-card__value">{value}</span>
      <p className="failsafe-card__description">{description}</p>
    </div>
  );
}

