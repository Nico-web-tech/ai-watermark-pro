# Watermark Wizard

Erstelle eine moderne, responsive Web-App für die batch-Verarbeitung von Bildern mit automatischem Wasserzeichen. Die App soll es ermöglichen, massenhaft KI-generierte Bilder hochzuladen und mit einem rechtssicheren Hinweis-Text zu versehen.

## Projektübersicht

- **Ziel**: Batch-Wasserzeichen-Tool für KI-generierte Bilder (100+ Bilder auf einmal)

- **Zielgruppe**: Digital Marketing, Content Creator, Social Media Manager

- **Tech-Stack**: React, Tailwind CSS, client-side Bildverarbeitung (kein Backend nötig)

- **Design**: Clean, modern, dunkler Modus, intuitive Bedienung

## Kernfunktionen (priorisiert)

1. **Massen-Upload**

   - Drag & Drop Zone für mehrere Bilder gleichzeitig

   - Unterstütze alle gängigen Formate: JPG, PNG, WebP

   - Automatische Erkennung der Bildformate (1:1, 9:16, 16:9, 4:5, etc.)

   - Zeige Vorschau-Thumbnails aller hochgeladenen Bilder mit Format-Indikator

2. **Einstellungsbereich (Sidebar rechts)**

   - **Text-Input**: Freitextfeld für den Wasserzeichen-Text (Standard: "KI-generiert")

   - **Text-Größe**: Schieberegler von 10px bis 100px (Schrittweite 2px)

   - **Text-Farbe**: Toggle-Button Schwarz/Weiß

   - **Abstand vom Rand**: Schieberegler 10px bis 200px (Schrittweite 10px)

   - **Position**: Fixed "rechts unten" (future-proof für weitere Positionen)

   - **Bildgröße runterskalieren**: 

     - Schieberegler mit 20%-Rasterung: 100% → 80% → 60% → 40% → 20%

     - Automatische Berechnung basierend auf Originalbild-Abmessungen

     - Zeige neue Dimensionen live an (z.B. "1080×1080 → 864×864 px")

3. **Live-Preview**

   - Zeige das aktuell ausgewählte Bild mit allen Einstellungen in Echtzeit

   - Großes Preview-Fenster neben der Upload-Liste

   - Möglichkeit, durch die Bilder zu klicken für Vorschau

4. **Massen-Export**

   - Button "Alle Bilder exportieren"

   - Download als ZIP-Datei mit allen verarbeiteten Bildern

   - Alternative: Einzel-Download pro Bild möglich

   - Fortschrittsanzeige während der Verarbeitung

## Seitenstruktur

- **Header**: Logo/Title "KI-Wasserzeichen Batch Tool", Dark Mode Toggle

- **Main Content Area** (2-Spalten-Layout):

  - Linke Spalte (60%): Upload-Zone + Bild-Grid mit Thumbnails

  - Rechte Spalte (40%): Einstellungsbereich + Live-Preview

- **Footer**: Export-Button, Bild-Anzahl, Gesamtverarbeitungsstatus

## Implementierungsreihenfolge

1. Grundgerüst: React App mit Tailwind CSS, Dark Mode Default

2. Upload-Komponente: Drag & Drop Zone mit Multi-File Support

3. Bild-Grid: Thumbnails aller hochgeladenen Bilder mit Format-Labels

4. Einstellungs-Panel: Alle Controls (Text, Größe, Farbe, Abstand, Skalierung)

5. Bildverarbeitung: Canvas-basierte Wasserzeichen-Funktion (client-side)

6. Live-Preview: Real-time Rendering der Einstellungen

7. Export-Funktion: ZIP-Download mit JSZip Bibliothek

8. UX-Polish: Loading States, Error Handling, Success Messages

## Technische Anforderungen

- **Kein Backend**: Alle Bildverarbeitung läuft im Browser mit HTML5 Canvas

- **Performance**: Verarbeite 100+ Bilder ohne Memory-Leaks

- **Bibliotheken**: 

  - `react-dropzone` für Upload

  - `jszip` für ZIP-Export

  - `file-saver` für Download

- **Responsive**: Mobile-first, aber Desktop-optimized (Hauptnutzung)

- **Accessibility**: ARIA-Labels, keyboard navigation

## Design-Spezifikationen

- **Farbschema**: 

  - Background: #0f0f0f (dark)

  - Primary: #6366f1 (indigo)

  - Text: #ffffff / #a1a1aa

  - Accent: #22c55e (success grün für Export)

- **Typography**: Inter Font, clean und modern

- **Components**: 

  - Rounded corners (8px)

  - Subtle shadows

  - Smooth transitions

  - Loading spinners

## Constraints

- Keine server-seitige Verarbeitung

- Keine externen APIs

- Keine Datenbank

- Client-side only für Datenschutz

- Max 500MB Gesamt-Upload-Limit (Browser-basiert)

## User Stories

- "Als Nutzer möchte ich 100 Bilder auf einmal hochladen, um Zeit zu sparen"

- "Als Nutzer möchte ich den Wasserzeichen-Text frei wählen, um flexibel zu sein"

- "Als Nutzer möchte ich die Bildgröße in 20%-Schritten reduzieren, um Speicher zu sparen"

- "Als Nutzer möchte ich alle Bilder mit einem Klick als ZIP herunterladen"

## Testing

- Teste mit verschiedenen Formaten: 1080×1080, 1080×1350, 1920×1080, 2160×2160

- Teste mit 100+ Bildern gleichzeitig

- Teste die Skalierung: 1080 → 864 → 648 → 432 → 216 px

- Teste Text-Lesbarkeit auf hellen und dunklen Bildern

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://ai-watermark-pro.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/98498a01-187c-4104-9e87-921e84e522bc).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
