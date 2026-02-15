# PRINZIP R Racer

Retro-Rennspiel im SNES "Top Gear" Stil (1991).
Gebaut mit HTML5 Canvas + JavaScript — kein Framework noetig.

## Lokal starten

Einfach `site/index.html` im Browser oeffnen.
Oder mit einem lokalen Server:

    cd site && python3 -m http.server 8080

Dann: http://localhost:8080

## Steuerung

- **Mobil**: Links/Rechts tippen zum Lenken. Auto faehrt automatisch.
- **Desktop**: Pfeiltasten Links/Rechts zum Lenken, Hoch/Runter fuer Gas/Bremse

## Deploy auf Railway

1. Push zu GitHub
2. Railway > New Project > Deploy from GitHub Repo
3. Railway erkennt das Dockerfile automatisch
4. Fertig — oeffentliche URL wird bereitgestellt

## Technik

- Pseudo-3D Strassenrendering (Vanishing-Point-Technik wie SNES Top Gear)
- Alle Grafiken werden per Canvas-API gezeichnet (keine externen Bilder)
- 9:16 Hochformat fuer Instagram / iPhone
- PRINZIP R Farbpalette: Rot #881a23, Gruen #3b4838, Offwhite #fbf5d9
- 3 Runden, 8 Autos (du + 7 Gegner)
