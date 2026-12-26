# SEYVO Website

Mehrsprachige Homepage (DE, EN, FR, IT) mit dem SEYVO Core als 3D-System.

## Lokal starten

Voraussetzung: Node.js ab 20.9.

```bash
npm install
```

```bash
npm run dev
```

Vorschau: http://localhost:3000 (leitet auf die passende Sprache weiter, Standard `/de`).

Produktionsstand lokal ansehen:

```bash
DEMO_MODE=preview npm run build && npm start
```

## Prüfen

```bash
npm run check
```

```bash
npx playwright install chromium && DEMO_MODE=preview npm run test:e2e
```

Die Tests laufen gegen den letzten Build. `DEMO_MODE` muss beim Build und beim Test gleich sein.
Zum Testen des Kerns: `?gl=off` erzwingt Standbilder, `?gl=force` erzwingt WebGL auch ohne Grafikkarte.

## Demo-CTA konfigurieren

Alle Buttons laufen über `DemoButton`; das Ziel steht zentral in `src/config/site.ts` und wird per Umgebungsvariable gewählt.

| `DEMO_MODE` | Verhalten |
| --- | --- |
| `booking` | Direkt zur Google-Buchungsseite (Standard in Produktion). Link in `src/config/site.ts`, mit `DEMO_BOOKING_URL` übersteuerbar |
| `form` | Eigenes Formular, Zustellung per POST an `DEMO_WEBHOOK_URL` |
| `preview` | Formular mit Prüfung, deutlich als Vorschau markiert, sendet nichts |
| `closed` | Ehrlicher Hinweis ohne Formular |

`DEMO_MODE`, `DEMO_BOOKING_URL`, `SITE_URL` und `SITE_INDEXABLE` gelten zur Build-Zeit. `DEMO_WEBHOOK_URL` und `DEMO_WEBHOOK_TOKEN` gelten zur Laufzeit. Ohne Webhook antwortet die API mit 503, das Formular meldet dann einen Fehler und nie einen Erfolg.

## Docker

```bash
docker build --build-arg SITE_URL=https://seyvo.ch -t seyvo-website .
```

```bash
docker run -p 3000:3000 --env-file .env.production seyvo-website
```

Davor gehört ein Reverse Proxy mit TLS, der `X-Forwarded-For` selbst setzt (die Begrenzung der Formularanfragen nutzt diesen Wert). Health-Check: `/api/health`.

## Aufbau

| Ort | Inhalt |
| --- | --- |
| `src/content/{de,en,fr,it}.ts` | Alle Texte, typisiert über `types.ts`: fehlt eine Übersetzung, schlägt der Typecheck fehl |
| `src/config/site.ts` | Unbestätigte Angaben, Demo-Modus, Indexierung |
| `src/core/` | 3D-Szene ohne React: Formationen, Posen, Lebenszyklus |
| `src/components/sections/` | Eine Datei pro Abschnitt |
| `src/styles/` | Design-Tokens und Abschnitts-Styles |
| `scripts/` | Standbilder und Marken-Assets aus der echten Szene erzeugen |

Seitenfolge: Hero, Problem, Demo, Lösung, Agenten, Branchen, Nutzen, Wissen, Integrationen, Sicherheit (mit Fehlerumgang und Entwicklungsstand), Einrichtung, FAQ, Demo-Anfrage. Alle Haupt-Buttons tragen denselben Text (`common.demoCta`).

Das Formular sendet `name`, `company`, `email`, `message`, `locale` und `receivedAt` als JSON.

Neue Unterseite: Ordner unter `src/app/[locale]/` anlegen, Metadaten über `pageMetadata()`, Eintrag in `sitemap.ts`. Das spätere Kundenportal gehört in eine eigene Anwendung (z. B. eigene Subdomain); diese Website braucht weder Login noch Datenbank.

Nach Änderungen am Kern: `npm run build && npm start`, dann `npm run assets:posters` und `npm run assets:brand`.
