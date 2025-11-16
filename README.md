# Schneefang – Webtool zur Bemessung von Schneefangeinrichtungen

Browser-Anwendung für die Auslegung von Schneefangsystemen auf geneigten Dächern in Deutschland. Die Berechnung orientiert sich an DIN EN 1991-1-3/NA (Schneelasten), den Hinweisdokumenten des ZVDH sowie Fachquellen wie Bubiza und THA Augsburg.

## Schnellstart

```bash
corepack pnpm install # oder: npm install
pnpm dev              # Entwicklungsserver (Vite)
pnpm build            # Produktionsbuild
pnpm preview          # Build lokal testen
```

> **Hinweis:** Auf diesem System ist Node.js ggf. noch nicht installiert. Bitte vor dem ersten Start Node.js ≥ 18 installieren oder mit einer vorhandenen Installation arbeiten.

## Datenbasis

- `public/data/snow-load-zones.sample.json` enthält eine kleine Beispielmenge für die DIBt-Zuordnung der Schneelastzonen (Stand 07.02.2023).  
  Ersetze sie durch die vollständige DIBt-Excel-Tabelle (`Zuordnung der Schneelastzonen nach Verwaltungsgrenzen`) in JSON-Form. Struktur:

  ```json
  {
    "state": "Bundesland",
    "district": "Landkreis / kreisfreie Stadt",
    "municipality": "Gemeinde / Stadt",
    "zone": "1|1a|2|2a|3"
  }
  ```

- Die Höhenkorrektur und Formbeiwerte folgen Bubiza-Kompendium „Schneefangsysteme“ (11.12.2024) und THA Augsburg „Bemessung von Schneefangsystemen“ (2016).

## Funktionsüberblick

- Mehrprojekt-Verwaltung mit local Cookie-Speicherung
- Mehrere Dachflächen pro Projekt mit Live-Bemessung
- Manuelle Übersteuerungen (grün markiert) mit Änderungs-Tracking
- Experten-Tooltips an allen Eingabe- und Ergebnisfeldern
- Validierungs- und Plausibilitätschecks
- PDF-Report mit Projekt- und Bemessungsdaten (pdfmake)

## Quellen & Normen

- DIBt: Zuordnung der Schneelastzonen nach Verwaltungsgrenzen, Stand 07.02.2023.  
- Bubiza: „Schneefangsysteme“, Abruf 11.12.2024. <https://wiki.bubiza.de/doku.php?id=schneefang>  
- THA Augsburg: „Bemessung von Schneefangsystemen“, 2016.  
- DIN EN 1991-1-3/NA:2019-04 – Nationaler Anhang Schnee- und Eislasten.  
- ZVDH: Fachregeln für Dächer mit Dachziegeln und Dachsteinen (Schneefanghinweise).

Bitte prüfe die Eingaben und Ergebnisse vor Verwendung auf Plausibilität und konformitätsgerechte Anwendung. Die endgültige statische Beurteilung bleibt in der Verantwortung der planenden Person.***

