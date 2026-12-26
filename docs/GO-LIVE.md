# Vor dem Go-live zu klären

Nichts davon wurde erfunden; die Seite lässt die Angaben weg oder kennzeichnet sie.

## Zwingend

- [ ] Rechtsform, Firmenname, Adresse, vertretungsberechtigte Person, UID (Impressum)
- [ ] Kontakt-E-Mail (`contactEmail` in `src/config/site.ts`)
- [ ] Datenschutzerklärung, juristisch geprüft (revDSG, ggf. DSGVO): Hosting, Server-Logs, Formular, Empfänger
- [x] Demo-Ablauf: Google-Buchungsseite verknüpft
- [ ] Echte Testbuchung durchführen: Bestätigung, Meet-Link, abgefragte Angaben, Absage
- [ ] Hosting-Standort und Domain, danach `SITE_URL` und `SITE_INDEXABLE=true`

## Inhalte bestätigen

- [ ] Entwicklungsstand im Sicherheitsabschnitt («Heute zu sehen», «In Entwicklung», «Geplant») laufend nachführen
- [ ] Zusage, Speicherort und beteiligte Anbieter vor dem Einsatz offenzulegen
- [ ] Zusage, die technische Einrichtung zu übernehmen und mit einer Aufgabe zu beginnen
- [ ] Gründervorstellung: nur Vornamen, Nachnamen und Rollen bei Bedarf ergänzen
- [x] Dauer und Kosten der Demo: 30 Minuten, kostenlos und unverbindlich (laut Buchungsseite)
- [ ] Funktionsumfang der sechs Agentenrollen und die FAQ-Antworten
- [ ] Geplante Integrationen (alle als «Geplant» markiert) und Nutzung der Markennamen
- [ ] Berechtigungsmodell, wie im Sicherheitsabschnitt gezeigt
- [ ] Beispielszenarien pro Branche
- [ ] Muttersprachliches Lektorat für EN, FR und IT
- [ ] Marken- und Namensrecherche zu Name und Zeichen «SEYVO»

## Technisch

- [ ] Formular produktiv testen, falls `DEMO_MODE=form`
- [ ] 3D-Leistung auf echten Geräten messen (ältere iPhones, Android-Mittelklasse, Office-Laptops)
- [ ] Test in Safari und Firefox sowie mit einem Screenreader
- [ ] Docker-Image auf dem Zielserver bauen
