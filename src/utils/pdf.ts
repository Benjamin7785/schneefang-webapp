import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import { Project, SurfaceWithResult } from '../domain/types';

const fontsVfs =
  (pdfFonts as { pdfMake?: { vfs?: Record<string, string> }; vfs?: Record<string, string> }).pdfMake?.vfs ??
  (pdfFonts as { vfs?: Record<string, string> }).vfs;

if (fontsVfs) {
  pdfMake.vfs = fontsVfs;
} else {
  console.warn(
    'pdfmake-VFS konnte nicht initialisiert werden. Bitte prüfen Sie die Version von pdfmake/build/vfs_fonts.',
  );
}

export function exportProjectToPdf(project: Project, surfaces: SurfaceWithResult[]) {
  const docDefinition = buildDocDefinition(project, surfaces);
  pdfMake.createPdf(docDefinition).download(`Schneefang-${project.location.projectName}.pdf`);
}

function buildDocDefinition(project: Project, surfaces: SurfaceWithResult[]) {
  return {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 60],
    defaultStyle: {
      fontSize: 10,
    },
    styles: {
      header: {
        fontSize: 18,
        bold: true,
        margin: [0, 0, 0, 8],
      },
      subheader: {
        fontSize: 12,
        bold: true,
        margin: [0, 0, 0, 4],
      },
      sectionHeader: {
        fontSize: 12,
        bold: true,
        margin: [0, 12, 0, 6],
      },
      tableHeader: {
        bold: true,
      },
      footnote: {
        fontSize: 8,
        italics: true,
      },
    },
    content: [
      { text: 'Schneefang-Bemessung', style: 'header' },
      {
        text: `Projekt: ${project.location.projectName}`,
        style: 'subheader',
      },
      {
        text: `Erstellt: ${formatDate(project.createdAt)} | Letzte Aktualisierung: ${formatDate(project.updatedAt)}`,
        margin: [0, 0, 0, 12],
      },
      {
        text: 'Projektinformationen',
        style: 'sectionHeader',
      },
      projectInfoTable(project),
      {
        text: 'Dachflächen und Bemessung',
        style: 'sectionHeader',
      },
      ...surfaces.flatMap((entry, index) => surfaceSection(entry, index + 1)),
      {
        text:
          'Hinweis: Die Berechnungen basieren auf den Eingabedaten und den Vorgaben aus DIN EN 1991-1-3/NA sowie ZVDH-Hinweisen. ' +
          'Manuelle Übersteuerungen sind im Report gekennzeichnet und sollten fachlich verifiziert werden.',
        style: 'footnote',
        margin: [0, 20, 0, 0],
      },
    ],
  };
}

function projectInfoTable(project: Project) {
  return {
    table: {
      widths: ['auto', '*', 'auto', '*'],
      body: [
        [
          { text: 'Adresse', style: 'tableHeader' },
          project.location.address || '-',
          { text: 'PLZ / Ort', style: 'tableHeader' },
          `${project.location.postalCode ?? ''} ${project.location.municipality ?? ''}`.trim() || '-',
        ],
        [
          { text: 'Landkreis', style: 'tableHeader' },
          project.location.district || '-',
          { text: 'Bundesland', style: 'tableHeader' },
          project.location.federalState || '-',
        ],
        [
          { text: 'Gelände-Höhe', style: 'tableHeader' },
          project.altitude != null ? `${formatNumber(project.altitude)} m ü. NN` : '-',
          { text: 'Notizen', style: 'tableHeader' },
          project.notes || '-',
        ],
      ],
    },
    layout: 'lightHorizontalLines',
  };
}

function surfaceSection(entry: SurfaceWithResult, index: number) {
  const { surface, result } = entry;

  const manualNotes: string[] = [];
  if (surface.overrides.groundSnowLoad) {
    manualNotes.push('Bodenschneelast manuell angepasst');
  }
  if (surface.overrides.roofSnowLoad) {
    manualNotes.push('Dachschneelast manuell angepasst');
  }
  if (surface.overrides.lineLoad) {
    manualNotes.push('Linienlast manuell angepasst');
  }
  if (surface.overrides.holderSpacing) {
    manualNotes.push('Halterabstand manuell angepasst');
  }

  return [
    {
      text: `Dachfläche ${index}: ${surface.name}`,
      style: 'subheader',
      margin: [0, index === 1 ? 0 : 12, 0, 6],
    },
    {
      table: {
        widths: ['auto', '*', 'auto', '*'],
        body: [
          [
            { text: 'Schneelastzone', style: 'tableHeader' },
            surface.zone || '-',
            { text: 'Gelände-Höhe', style: 'tableHeader' },
            surface.altitude != null ? `${formatNumber(surface.altitude)} m` : '-',
          ],
          [
            { text: 'Dachneigung', style: 'tableHeader' },
            `${formatNumber(surface.slope)} °`,
            { text: 'Abstand Schneefang–First', style: 'tableHeader' },
            `${formatNumber(surface.guardDistance)} m`,
          ],
          [
            { text: 'Dachbreite (Traufe)', style: 'tableHeader' },
            `${formatNumber(surface.surfaceWidth)} m`,
            { text: 'Dachlänge (Firstrichtung)', style: 'tableHeader' },
            `${formatNumber(surface.surfaceLength)} m`,
          ],
          [
            { text: 'Formbeiwert μ', style: 'tableHeader' },
            formatNumber(surface.shapeCoefficient),
            { text: 'Expositionsfaktor C_e', style: 'tableHeader' },
            formatNumber(surface.exposureCoefficient),
          ],
          [
            { text: 'Thermischer Faktor C_t', style: 'tableHeader' },
            formatNumber(surface.thermalCoefficient),
            { text: 'Zusatzfaktor', style: 'tableHeader' },
            formatNumber(surface.additionalFactor),
          ],
          [
            { text: 'Halter je Reihe', style: 'tableHeader' },
            `${surface.guardRows}`,
            { text: 'Tragfähigkeit je Halter', style: 'tableHeader' },
            `${formatNumber(surface.holderCapacity)} kN`,
          ],
        ],
      },
      layout: 'lightHorizontalLines',
    },
    {
      table: {
        widths: ['*', '*'],
        body: [
          [
            { text: 'Bodenschneelast s_k', style: 'tableHeader' },
            `${formatNumber(result.groundSnowLoad)} kN/m²${
              surface.manual.groundSnowLoad != null ? ` (manuell: ${formatNumber(surface.manual.groundSnowLoad)} kN/m²)` : ''
            }`,
          ],
          [
            { text: 'Dachschneelast s_i', style: 'tableHeader' },
            `${formatNumber(result.roofSnowLoad)} kN/m²${
              surface.manual.roofSnowLoad != null ? ` (manuell: ${formatNumber(surface.manual.roofSnowLoad)} kN/m²)` : ''
            }`,
          ],
          [
            { text: 'Linienlast F_s', style: 'tableHeader' },
            `${formatNumber(result.lineLoadPerMeter)} kN/m${
              surface.manual.lineLoad != null ? ` (manuell: ${formatNumber(surface.manual.lineLoad)} kN/m)` : ''
            }`,
          ],
          [
            { text: 'Linienlast je Reihe', style: 'tableHeader' },
            `${formatNumber(result.lineLoadPerRow)} kN/m`,
          ],
          [
            { text: 'Empf. Halterabstand', style: 'tableHeader' },
            `${formatNumber(result.recommendedHolderSpacing)} m${
              surface.manual.holderSpacing != null ? ` (manuell: ${formatNumber(surface.manual.holderSpacing)} m)` : ''
            }`,
          ],
          [
            { text: 'Gesamtlinienlast', style: 'tableHeader' },
            `${formatNumber(result.totalLineLoad)} kN`,
          ],
        ],
      },
      layout: 'lightHorizontalLines',
      margin: [0, 8, 0, 0],
    },
    manualNotes.length > 0
      ? {
          text: `Übersteuerungen: ${manualNotes.join(', ')}`,
          style: 'footnote',
          margin: [0, 4, 0, 0],
        }
      : { text: '', margin: [0, 0, 0, 0] },
    entry.result.warnings.length
      ? {
          ul: entry.result.warnings,
          margin: [0, 4, 0, 0],
        }
      : { text: '', margin: [0, 0, 0, 0] },
  ];
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 }).format(value);
}

function formatDate(value: string): string {
  try {
    return new Intl.DateTimeFormat('de-DE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

