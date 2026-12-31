#!/usr/bin/env python3
"""Prozesswurm – Seitenbaukasten.

Baut alle Seiten aus werkzeug/seiten/*.html mit gemeinsamer Kopf- und Fußzeile.
Aufruf (im Hauptordner des Archivs):  python3 _bau/website/bauen.py

Jede Quelldatei beginnt mit einer Kopfzeile in diesem Format:
<!--{"pfad": "ueber-uns/", "titel": "Über uns", "beschreibung": "...", "menue": "ueber-uns"}-->

Neue Montags-Wurm-Ausgabe: Datei _bau/website/seiten/2x-mw-JJJJ-MM-TT.html anlegen,
Eintrag oben in _bau/website/daten/ausgaben.json ergänzen, Skript laufen lassen.

Optional "seitentitel": kürzerer Titel nur fürs Suchergebnis (<title>, og:title). Überschrift und Karten nutzen weiter "titel".

Nach jedem Bau und vor jedem Veröffentlichen: node _bau/pruefen.js (danach mit --live für die echte Seite).
Neue Lektion, Ausgabe oder Seite: Alltagswörter in daten/suchworte.json eintragen, sonst bricht der Bau ab.

Regeln seit 29.10.2026 (bitte einhalten):
- ausgaben.json: jeder Eintrag hat zusätzlich "stichwort" (ein, zwei Wörter, z. B. "Zuständigkeit")
  und "bild" (Titelbild, z. B. "assets/img/mw-JJJJ-MM-TT-titel.webp"). Die neueste Ausgabe erscheint
  und "themen" (Liste, ein bis zwei aus MW_THEMEN: ki, zustaendig, zeit, ablauf, team) für den Filter.
  Sie steht damit groß auf der Startseite und auf „Für Teams“, alle Ausgaben mit Bild in der Übersicht.
- Kopfzeile der Ausgabe: "bild" setzen (gleiches Titelbild). Daraus baut das Skript automatisch
  das Vorschaubild für LinkedIn (assets/og/…jpg, 1200 × 627). Dafür braucht es Node und Playwright.
- {{teilen}} wird nicht mehr gebraucht (seit 13.12.2026): „Seite weitergeben“ ist ein Knopf in der Fußzeile.
- Abschnitt 6 heißt auf der Website „6. Lied oder Kurzvideo der Woche“.
- Handgriff der Woche als Text (Liste) im Kasten; eine Beispieltabelle als echte HTML-Tabelle
  (class="example-table" in div.table-wrap), nicht als Bild, damit sie vorlesbar ist.
- Lektionen und Fachbegriffe holt das Skript selbst aus lernwerkstatt/index.html
  (aus-lernwerkstatt.js → daten/lektionen.json). Lerninhalte (Lektionen, Begriffe) bleiben in der
  Lernwerkstatt; die Website verlinkt nur dorthin und zeigt sie nicht noch einmal (Wunsch 29.10.2026).
- Platzhalter für Seiten: {{lektionen:b01,b02}} (Lektionskarten), {{lernpfad:Name|b01,b02}}
  (fertiger Team-Lernpfad mit Link), {{neueste_gross}}, {{einstieg}} (Auswahl aus daten/einstieg.json),
  {{feedback}} (Mail-Link für Rückmeldungen), {{symbol:name}} (Symbol aus der Lernwerkstatt, Liste MI in
  lernwerkstatt/index.html; seit 16.12.2026 für alle Kacheln: kein Bild, sondern Symbol in Farbfeld c1 bis c4).
  Unbekannte Platzhalter brechen den Bau ab.
- Wurmloch (seit 16.12.2026): /wurmloch/ ist die einzige Übersicht der KI-Bausteine, je Baustein eine Seite
  wurmloch/<name>/ (Muster: 71-wurmloch-steckbrief.html): Ärgernis, Kuddelmuddel, Handgriff, Anweisung in
  <pre class="prompt" id="…"> mit Knopf data-copy-von="…", ausgedachtes Beispiel, {{fragen}}, {{lektionen:…}}.
  Was ein Werkzeug ist, steht nur in der Lernwerkstatt; der Baustein verlinkt die Lektion und erklärt es nicht neu.
  Neuer Baustein: Kachel in 70-wurmloch.html in der passenden Gruppe ergänzen (drei Gruppen seit 31.12.2026), sonst nichts (keine Kachel auf Entdecken, kein Vorlagen-Eintrag).
- Alles greift ineinander (seit 31.12.2026): keine Inseln. daten/verbindungen.json ist die einzige Stelle dafür.
  Jede Vorlage und jeder Baustein bekommt dort den nächsten Schritt, daraus entsteht der Kasten „So geht es weiter“.
  Zur Lektion gehört ein Werkzeug automatisch über {{lektionen:…}}; daraus entsteht lernwerkstatt/verbindungen.js
  („Jetzt anwenden“ in Lektion, Werkzeugkiste und Problemen). Danach node _bau/lektionsseiten.mjs laufen lassen.
- Teampakete (seit 16.12.2026): daten/pakete.json. Je Paket baut das Skript die Seite fuer-teams/<id>/ selbst
  (Lernpfad, Vorlage, KI-Baustein, Montags-Wurm, Lied, Plan für die Teamrunden). {{pakete}} zeigt die Kacheln.
  Neue Vorlage oder neuer Baustein: Pfad ins passende Paket schreiben, dann erscheint auch der Hinweis
  „steckt im Teampaket“ auf der Vorlagenseite von allein.
"""
import datetime
import html
import json
import os
import re
import subprocess
import sys

HAUPT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
QUELLE = os.path.join(HAUPT, "_bau", "website", "seiten")
DATEN = os.path.join(HAUPT, "_bau", "website", "daten")
LERNWERKSTATT = "lernwerkstatt/"  # relativ zum Hauptordner, wird mit Pfad-Vorsilbe versehen
BREVO = ("https://f509acc4.sibforms.com/serve/MUIFAG7E7H_pxKUm92N5L95yq3kpYnnNVdWem9VyMNff-VNoTRBYAzOueDJjIsg2ujVdaPZ4yDhSMb-"
         "tlaIgg_-oOeSC1Ts4J1QHxs3_TwME7mZ5xJWayF2IRWz7kiKvsuT0zZwwbqN3QppFo8W1lraSVY3LeAKGHJrg5ju-T9oqiI7KnEBK0NfMHS_uS35AX1_lW6NGoTZMD-Yu9g==")
DOMAIN = "https://www.prozesswurm.de/"

CSP = ("default-src 'self'; img-src 'self' data: https://prozesswurm.goatcounter.com; style-src 'self'; font-src 'self'; "
       "script-src 'self' 'inline-speculation-rules'; "
       "connect-src 'self' https://prozesswurm.goatcounter.com; form-action 'none'; "
       "base-uri 'self'; object-src 'none'; upgrade-insecure-requests")

ICON = {
    "brief": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/></svg>',
    "suche": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    "menue": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    "pfeil": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    "instagram": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    "linkedin": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/></svg>',
    "youtube": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/></svg>',
    "spotify": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
    "suno": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    "buch": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/></svg>',
    "post": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    "ohr": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
    "kette": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    "team": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 5.5 2 5.5 5"/></svg>',
    "farbe": ('<svg class="ic-auto" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>'
              '<svg class="ic-light" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
              '<svg class="ic-dark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'),
    "herz": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/></svg>',
    "teilen": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 7.5l4-4 4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    "zurueck": '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
}

KANAELE = [
    ("instagram", "Instagram", "Comics und kurze Clips", "https://www.instagram.com/prozesswurm/"),
    ("linkedin", "LinkedIn", "Montags-Wurm und Praxistipps", "https://www.linkedin.com/company/prozesswurm/"),
    ("youtube", "YouTube", "Lieder und Kurzvideos", "https://www.youtube.com/@Prozesswurm"),
    ("spotify", "Spotify", "Der Podcast", "https://open.spotify.com/show/1HXgfdJge3mqgA1BxTc2V4"),
    ("suno", "Suno", "Alle Lieder", "https://suno.com/@prozesswurm"),
]

# Seit 08.12.2026 aufgeräumt: drei Reiter plus Lernwerkstatt. „Hören und sehen“, Spiel, Vorlagen und
# Sprachwerkstatt sammelt die Seite „Entdecken“, „Über uns“ steht in der Fußzeile.
MENUE = [
    ("entdecken", "Entdecken", "entdecken/"),
    ("teams", "Für Teams", "fuer-teams/"),
    ("montags-wurm", "Montags-Wurm", "montags-wurm/"),
]
NEU_IM_MENUE = {"entdecken"}  # seit 08.12.2026 (Spiel); später wieder leeren: set()
STARTTITEL = "Prozesswurm – Prozessmanagement einfach erklärt"
FEEDBACK = ("mailto:info@prozesswurm.de?subject=" + "R%C3%BCckmeldung%20zur%20Website"
            + "&body=" + "Das%20gef%C3%A4llt%20mir%3A%0A%0ADas%20fehlt%20mir%3A%0A%0AHier%20hakt%20es%3A%0A")
VORSCHAU = []  # wird beim Bauen gefüllt, daraus entstehen die Vorschaubilder


MONATE = {"januar": 1, "februar": 2, "märz": 3, "april": 4, "mai": 5, "juni": 6, "juli": 7, "august": 8,
          "september": 9, "oktober": 10, "november": 11, "dezember": 12}
ORG = {"@type": "Organization", "@id": DOMAIN + "#org", "name": "Prozesswurm", "url": DOMAIN,
       "logo": DOMAIN + "assets/img/favicon-180.png", "email": "info@prozesswurm.de",
       "description": "Prozesswurm erklärt Prozessmanagement so einfach wie möglich: kostenlose Lernwerkstatt, Montags-Wurm, Lieder und Comics.",
       "sameAs": [k[3] for k in KANAELE]}


def strukturdaten(seite):
    """Strukturierte Daten (JSON-LD) für Google und KI-Suchen. Nur Daten, kein ausführbares Skript."""
    pfad = seite["pfad"]
    if seite.get("verstecken") or pfad == "404.html":
        return []
    url = DOMAIN + pfad
    teile = [ORG]
    if pfad == "":
        teile.append({"@type": "WebSite", "@id": DOMAIN + "#web", "url": DOMAIN, "name": "Prozesswurm",
                      "inLanguage": "de", "publisher": {"@id": DOMAIN + "#org"}})
    krumen = [{"@type": "ListItem", "position": 1, "name": "Prozesswurm", "item": DOMAIN}]
    if pfad.startswith("montags-wurm/") and pfad != "montags-wurm/":
        krumen.append({"@type": "ListItem", "position": 2, "name": "Montags-Wurm", "item": DOMAIN + "montags-wurm/"})
        tag, monat, jahr = pfad.split("/")[1].split("-")
        art = {"@type": "Article", "headline": seite["titel"], "description": seite["beschreibung"], "url": url,
               "inLanguage": "de", "datePublished": f"{jahr}-{MONATE[monat]:02d}-{int(tag):02d}",
               "author": {"@id": DOMAIN + "#org"}, "publisher": {"@id": DOMAIN + "#org"},
               "isPartOf": {"@type": "Periodical", "name": "Der Montags-Wurm", "url": DOMAIN + "montags-wurm/"}}
        if seite.get("bild"):
            art["image"] = DOMAIN + seite["bild"]
        teile.append(art)
    if seite.get("fragen"):
        teile.append({"@type": "FAQPage", "url": url, "inLanguage": "de",
                      "mainEntity": [{"@type": "Question", "name": f, "acceptedAnswer": {"@type": "Answer", "text": a}}
                                     for f, a in seite["fragen"]]})
    if pfad:
        krumen.append({"@type": "ListItem", "position": len(krumen) + 1, "name": seite["titel"], "item": url})
        teile.append({"@type": "BreadcrumbList", "itemListElement": krumen})
    daten_ld = {"@context": "https://schema.org", "@graph": teile}
    text = json.dumps(daten_ld, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    return ['<script type="application/ld+json">' + text + "</script>"]


def e(text):
    return html.escape(text, quote=True)


def vorschau_name(pfad):
    return (pfad.strip("/").replace("/", "-").replace(".html", "") or "start")


def _stand(datei):
    """Kurzer Fingerabdruck einer Datei: ändert sich die Datei, ändert sich die Adresse, der Browser lädt neu."""
    import hashlib
    with open(os.path.join(HAUPT, datei), "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()[:8]


STAND = {"css": _stand("assets/css/style.css"), "theme": _stand("assets/js/theme.js"), "main": _stand("assets/js/main.js")}


def kopf(seite, p):
    titel = seite["titel"]
    voller_titel = STARTTITEL if seite["pfad"] == "" else f"{seite.get('seitentitel', titel)} – Prozesswurm"
    og_datei = vorschau_name(seite["pfad"])
    if seite["pfad"].startswith("montags-wurm/") and seite["pfad"] != "montags-wurm/" and "og_oben" not in seite:
        for a in daten("ausgaben.json"):
            if seite["pfad"] == f'montags-wurm/{a["pfad"]}/':
                seite["og_oben"] = f'Montags-Wurm · {a["datum"]}'

    VORSCHAU.append({"datei": og_datei, "titel": seite.get("og_titel", titel if seite["pfad"] else "Prozessmanagement, endlich verständlich."),
                     "oben": seite.get("og_oben", "Prozessmanagement einfach erklärt"), "bild": seite.get("bild", "assets/img/titel-zukunftsstadt.webp")})
    bild = f"assets/og/{og_datei}.jpg"
    zeilen = [
        "<!doctype html>",
        '<html lang="de">',
        "<head>",
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
        f"<title>{e(voller_titel)}</title>",
        f'<meta name="description" content="{e(seite["beschreibung"])}">',
        f'<meta http-equiv="Content-Security-Policy" content="{CSP}">',
        '<meta name="referrer" content="strict-origin-when-cross-origin">',
        '<meta name="theme-color" content="#1D7432">',
        f'<meta property="og:title" content="{e(voller_titel)}">',
        f'<meta property="og:description" content="{e(seite["beschreibung"])}">',
        '<meta property="og:type" content="website">',
        f'<meta property="og:url" content="{DOMAIN}{seite["pfad"]}">',
        f'<meta property="og:image" content="{DOMAIN}{bild}">',
        '<meta property="og:image:type" content="image/jpeg">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="627">',
        f'<meta property="og:image:alt" content="{e(voller_titel)}">',
        '<meta property="og:site_name" content="Prozesswurm">',
        '<meta property="og:locale" content="de_DE">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<link rel="canonical" href="{DOMAIN}{seite["pfad"]}">',
    ]
    if seite.get("verstecken"):
        zeilen.append('<meta name="robots" content="noindex">')
    zeilen += [
        f'<link rel="icon" href="{p}assets/img/favicon-32.png" sizes="32x32" type="image/png">',
        f'<link rel="apple-touch-icon" href="{p}assets/img/favicon-180.png">',
        f'<link rel="preload" href="{p}assets/fonts/bricolage-grotesque-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>',
        f'<link rel="stylesheet" href="{p}assets/css/style.css?v={STAND["css"]}">',
        f'<script src="{p}assets/js/theme.js?v={STAND["theme"]}"></script>',
    ] + ([f'<script src="{p}assets/js/weiche.js"></script>'] if seite.get("weiche") else []) + (
        # Seiteneigenes Skript (z. B. das Spiel): "skript": "spiel.js" in der Kopfzeile (mehrere mit Leerzeichen), Datei liegt in assets/js/
        [f'<script src="{p}assets/js/{s}?v={_stand("assets/js/" + s)}" defer></script>' for s in seite["skript"].split()] if seite.get("skript") else []) + [
        f'<script src="{p}assets/js/main.js?v={STAND["main"]}" defer></script>',
        '<script type="speculationrules">',
        # Regel über CSS-Auswahl statt Adressmuster: Google las "/*" sonst als Links und meldete 404.
        '{"prefetch":[{"where":{"and":[{"selector_matches":"a[href]:not([href^=\'http\']):not([href^=\'mailto\']):not([href^=\'#\'])"},{"not":{"selector_matches":"a[href*=\'lernwerkstatt\'], a[href*=\'newsletter\']"}}]},"eagerness":"moderate"}]}',
        "</script>",
    ] + strukturdaten(seite) + [
        '<script data-goatcounter="https://prozesswurm.goatcounter.com/count" async src="/assets/js/zaehlen.js"></script>',
        "</head>",
        "<body>",
        '<a class="skip-link" href="#inhalt">Zum Inhalt springen</a>',
    ]
    menue = []
    for schluessel, name, ziel in MENUE:
        aktiv = ' aria-current="page"' if seite.get("menue") == schluessel else ""
        ziel_url = f"{p}{ziel}" if ziel else (p or "./")
        # Kleines „Neu“ am Reiter, solange es auf „Entdecken“ etwas Neues gibt (NEU_IM_MENUE leeren, wenn nicht mehr)
        neu = '<span class="nav-neu">Neu</span>' if schluessel in NEU_IM_MENUE else ""
        menue.append(f'        <li><a href="{ziel_url}"{aktiv}>{name}{neu}</a></li>')
    zeilen.append(f"""<header class="site-header">
  <div class="wrap">
    <a class="brand" href="{p or './'}" aria-label="Prozesswurm, zur Startseite">
      <img src="{p}assets/img/prozesswurm.webp" alt="" width="240" height="218">
      <span>Prozesswurm</span>
    </a>
    <div class="header-tools">
      <button type="button" class="icon-button theme-cycle" data-theme-cycle data-current="auto" aria-label="Darstellung: Automatisch. Antippen zum Wechseln">
        {ICON["farbe"]}
      </button>
      <button type="button" class="icon-button" data-search-open aria-haspopup="dialog">
        {ICON["suche"]}
        <span class="visually-hidden">Seite durchsuchen</span>
      </button>
      <button type="button" class="icon-button menu-toggle" aria-expanded="false" aria-controls="hauptmenue">
        {ICON["menue"]}
        <span class="menu-label">Menü</span>
      </button>
    </div>
    <nav class="main-nav" id="hauptmenue" aria-label="Hauptmenü" data-open="false">
      <ul>
{chr(10).join(menue)}
        <li class="nav-cta"><a href="{p}{LERNWERKSTATT}">Lernwerkstatt starten</a></li>
      </ul>
    </nav>
  </div>
</header>
""")
    return "\n".join(zeilen)


def fuss(p):
    """Fußzeile seit 22.12.2026: vier Knöpfe, Kanäle als Symbole, Pflichtangaben. Kein Werbetext, nichts, was schon im Menü oder auf der Startseite steht."""
    kanaele = "\n".join(
        f'        <li><a href="{url}" rel="noopener" aria-label="{name}" title="{name}">{ICON[k]}</a></li>' for k, name, _, url in KANAELE
    )
    return f"""
<footer class="site-footer">
  <div class="wrap footer-main">
    <div class="footer-knoepfe">
      <a class="footer-knopf" href="{p}ueber-uns/">{ICON["team"]}<span>Über uns</span></a>
      <a class="footer-knopf" href="{p}freunde/">{ICON["herz"]}<span>Freunde</span></a>
      <a class="footer-knopf" href="{FEEDBACK}">{ICON["brief"]}<span>Schreib mir</span></a>
      <button type="button" class="footer-knopf" data-teilen>{ICON["teilen"]}<span aria-live="polite">Weitergeben</span></button>
    </div>
    <nav aria-label="Prozesswurm auf anderen Kanälen">
      <ul class="social-row">
{kanaele}
      </ul>
    </nav>
  </div>
  <div class="footer-bottom">
    <div class="wrap">
      <nav class="footer-legal" aria-label="Rechtliches">
        <a href="{p}impressum/">Impressum</a>
        <a href="{p}datenschutz/">Datenschutz</a>
        <a href="{p}barrierefreiheit/">Barrierefreiheit</a>
      </nav>
      <p>© 2026 Prozesswurm · Bilder mit KI erstellt</p>
    </div>
  </div>
</footer>

<dialog class="search-dialog" id="suche" aria-labelledby="suche-titel">
  <form method="dialog" role="search">
    <h2 id="suche-titel" class="visually-hidden">Seite durchsuchen</h2>
    <div class="search-row">
      <label for="suchfeld" class="visually-hidden">Suchbegriff</label>
      <input id="suchfeld" type="search" placeholder="Wonach suchst du? Zum Beispiel Urlaub" autocomplete="off">
      <button type="submit" class="icon-button" value="schliessen">Schließen</button>
    </div>
  </form>
  <ul class="search-results" id="suchergebnisse" aria-live="polite"></ul>
  <p class="search-empty" id="suchhinweis" hidden>Nichts gefunden. Versuch es mit einem anderen Wort.</p>
</dialog>
</body>
</html>
"""


# ---------- Bausteine, die Seiten über {{platzhalter}} einsetzen ----------
# Jeder Baustein bekommt die Pfad-Vorsilbe p und die Seite (Kopfzeile + Inhalt).

def daten(name):
    return json.load(open(os.path.join(DATEN, name), encoding="utf-8"))


def erster_satz(text):
    m = re.match(r"(.+?[.!?“])(\s|$)", text)
    return m.group(1) if m else text


def baustein_probleme(p, seite=None):
    d = daten("probleme.json")

    def ziel(x):
        """Ärgernisse mit eigener Seite (seit 28.11.2026) führen dorthin, die anderen direkt in die Lernwerkstatt."""
        return f'{p}{x["seite"]}' if x.get("seite") else f'{p}{LERNWERKSTATT}#problem={e(x["id"])}'

    def karten(liste):
        out = []
        for x in liste:
            svg = x["svg"].replace('class="ico"', 'class="prob-ico"')
            out.append(
                f'<li><a class="prob-card" href="{ziel(x)}">{svg}'
                f'<span><b>{e(x["t"])}</b><small>{e(erster_satz(x["k"]))}</small></span><i aria-hidden="true">→</i></a></li>'
            )
        return "\n".join(out)

    return f"""<div class="seg" role="tablist" aria-label="Bereich">
  <button type="button" role="tab" id="tab-job" aria-controls="panel-job" aria-selected="true" data-tab="job">Im Job</button>
  <button type="button" role="tab" id="tab-home" aria-controls="panel-home" aria-selected="false" tabindex="-1" data-tab="home">Zu Hause</button>
</div>
<ul class="prob-list" id="panel-job" role="tabpanel" aria-labelledby="tab-job" data-limit="4">
{karten(d["job"])}
</ul>
<ul class="prob-list" id="panel-home" role="tabpanel" aria-labelledby="tab-home" hidden>
{karten(d["home"])}
</ul>
<button type="button" class="link-button" data-show-all="panel-job" hidden>Alle anzeigen</button>"""


def baustein_vorlagen(p, seite=None):
    """Seite /vorlagen/: alle Druckvorlagen nach Lebenslagen gruppiert (seit 13.12.2026 aus daten/vorlagen.json).
    Name der Vorlage kommt aus {{vorlage:Name|…}} der jeweiligen Seite. Neue Vorlage: Seite anlegen, Eintrag in vorlagen.json."""
    d = daten("vorlagen.json")
    namen = {}
    ordner = os.path.join(os.path.dirname(os.path.abspath(__file__)), "seiten")
    for datei in sorted(os.listdir(ordner)):
        text = open(os.path.join(ordner, datei), encoding="utf-8").read()
        m_pfad = re.search(r'"pfad":\s*"([^"]*)"', text)
        m_vorlage = re.search(r"\{\{vorlage:([^|}]+)", text)
        if m_pfad and m_vorlage:
            namen[m_pfad.group(1)] = m_vorlage.group(1).strip()
    teile = []
    for g in d["gruppen"]:
        out = []
        for x in g["eintraege"]:
            if x["seite"] not in namen:
                sys.exit(f"vorlagen.json: Seite {x['seite']} fehlt oder hat keine {{{{vorlage:…}}}}")
            svg = x["svg"].replace('class="ico"', 'class="prob-ico"')
            out.append(
                f'<li><a class="prob-card" href="{p}{x["seite"]}">{svg}'
                f'<span><b>{e(namen[x["seite"]])}</b><small>{e(x["kurz"])}</small></span><i aria-hidden="true">→</i></a></li>'
            )
        teile.append(f'<h2 class="vorlagen-gruppe">{e(g["titel"])}</h2>\n<ul class="prob-list">\n' + "\n".join(out) + "\n</ul>")
    return "\n".join(teile)


def baustein_kanaele(p, seite=None):
    return '<ul class="channels">\n' + "\n".join(
        f'  <li><a class="channel" href="{url}" rel="noopener"><span class="channel-icon">{ICON[k]}</span>'
        f'<span class="channel-text"><strong>{name}</strong><small>{text}</small></span></a></li>'
        for k, name, text, url in KANAELE
    ) + "\n</ul>"


def baustein_newsletter(p, seite=None):
    return f"""<div class="newsletter">
  <div class="newsletter-text">
    <h2 id="newsletter-titel">Den Montags-Wurm per E-Mail</h2>
    <p>Jeden Montag in deinem Postfach. Du bekommst erst eine Bestätigungsmail, abmelden geht jederzeit mit einem Klick.</p>
  </div>
  <a class="button" href="{BREVO}" rel="noopener">Kostenlos abonnieren {ICON["pfeil"]}</a>
</div>"""


def medium_link(x, art):
    if art == "lied":
        return f'https://suno.com/song/{x["id"]}', "Lied auf Suno", ICON["suno"]
    if x.get("art") == "s":
        return f'https://www.youtube.com/shorts/{x["id"]}', "Kurzvideo auf YouTube", ICON["youtube"]
    return f'https://www.youtube.com/watch?v={x["id"]}', "Video auf YouTube", ICON["youtube"]


def baustein_einstieg(p, seite=None):
    """Kleine Auswahl zum Einstieg auf „Hören und sehen“ (Liste in daten/einstieg.json)."""
    d = daten("medien.json")
    wahl = daten("einstieg.json")[:3]  # seit 13.12.2026 nur die ersten drei, der Rest steht in der Liste darunter
    alle = {("lied", x["id"]): x for x in d["lieder"]}
    alle.update({("video", x["id"]): x for x in d["videos"]})
    out = []
    for w in wahl:
        x = alle.get((w["art"], w["id"]))
        if not x:
            continue
        url, art, icon = medium_link(x, w["art"])
        out.append(f'<li><a class="pick" href="{e(url)}" rel="noopener"><span class="media-icon">{icon}</span>'
                   f'<span class="pick-text"><small>{art}</small><b>{e(x["titel"])}</b><span>{e(w["warum"])}</span></span></a></li>')
    return '<ul class="picks">\n' + "\n".join(out) + "\n</ul>"


def baustein_medien(p, seite=None):
    d = daten("medien.json")
    kat = d["kategorien"]
    vorhanden = [k for k in kat if any(x["kat"] == k for x in d["lieder"] + d["videos"])]
    chips = ['<button type="button" class="chip" data-kat="" aria-pressed="true">Alle</button>'] + [
        f'<button type="button" class="chip" data-kat="{k}" aria-pressed="false">{e(kat[k])}</button>' for k in vorhanden
    ]
    zeilen = []
    for art, liste in (("lied", d["lieder"]), ("video", d["videos"])):
        for x in liste:
            url, text, icon = medium_link(x, art)
            zeilen.append(
                f'<li data-art="{art}" data-kat="{x["kat"]}"><a class="media-row" href="{e(url)}" rel="noopener">'
                f'<span class="media-icon">{icon}</span><span class="media-text"><b>{e(x["titel"])}</b>'
                f'<small>{text} · {e(kat.get(x["kat"], ""))}</small></span><i aria-hidden="true">→</i></a></li>'
            )
    gesamt = len(d["lieder"]) + len(d["videos"])
    return f"""<details class="all-media">
<summary><span><b>Alle {gesamt} Lieder und Videos durchsuchen</b><small>Nach Thema filtern oder nach einem Wort suchen</small></span></summary>
<div class="media-tools">
  <div class="seg seg3" role="group" aria-label="Art">
    <button type="button" data-art-set="" aria-pressed="true">Alles</button>
    <button type="button" data-art-set="lied" aria-pressed="false">Lieder ({len(d["lieder"])})</button>
    <button type="button" data-art-set="video" aria-pressed="false">Videos ({len(d["videos"])})</button>
  </div>
  <div class="filter-field">
    <label for="medienfilter">Titel suchen</label>
    <input id="medienfilter" type="search" placeholder="Zum Beispiel Hut, Chaos oder KI" autocomplete="off">
  </div>
  <div class="chips" role="group" aria-label="Thema">
    {" ".join(chips)}
  </div>
</div>
<p class="media-count" id="medienanzahl" aria-live="polite"></p>
<ul class="media-list" id="medienliste">
{chr(10).join(zeilen)}
</ul>
<p class="search-empty" id="medienleer" hidden>Nichts gefunden. Versuch es mit einem anderen Wort oder Thema.</p>
</details>"""


def ausgabe_bild(p, a, klasse, laden="lazy"):
    if not a.get("bild"):
        return ""
    return (f'<figure class="ai-figure {klasse}"><img src="{p}{e(a["bild"])}" width="960" height="540" alt="" loading="{laden}">'
            f'<span class="ai-note">Mit KI erstellt</span></figure>')


# Themen zum Filtern auf der Montags-Wurm-Seite (seit 22.12.2026). Höchstens sechs, damit es übersichtlich bleibt.
MW_THEMEN = [("ki", "KI im Alltag"), ("zustaendig", "Wer ist zuständig?"), ("zeit", "Zeit und Ruhe"),
             ("ablauf", "Abläufe ändern"), ("team", "Lernen und Team")]


def ausgaben_filter(liste):
    """Knöpfe zum Filtern. Sichtbar erst mit JavaScript, ohne bleibt die ganze Liste stehen."""
    erlaubt = {k for k, _ in MW_THEMEN}
    for a in liste:
        if not a.get("themen") or set(a["themen"]) - erlaubt:
            raise SystemExit(f'ausgaben.json: "{a["pfad"]}" braucht "themen" aus {sorted(erlaubt)}')
    knopf = lambda art, wert, name, an: f'<button type="button" class="chip" data-{art}="{wert}" aria-pressed="{an}">{name}</button>'
    zeile = knopf("thema", "", "Alle", "true") + "".join(
        knopf("thema", k, e(n), "false") for k, n in MW_THEMEN if any(k in a["themen"] for a in liste))
    aus = f'<div class="chips" role="group" aria-label="Nach Thema filtern">{zeile}</div>'
    jahre = sorted({a["pfad"][-4:] for a in liste}, reverse=True)
    if len(jahre) > 1:  # Jahre erscheinen von selbst, sobald es Ausgaben aus zwei Jahren gibt
        aus += ('<div class="chips" role="group" aria-label="Nach Jahr filtern">' + knopf("jahr", "", "Alle Jahre", "true")
                + "".join(knopf("jahr", j, j, "false") for j in jahre) + "</div>")
    return f'<div class="mw-filter" id="mw-filter" hidden>{aus}<p class="visually-hidden" id="mw-anzahl" aria-live="polite"></p></div>\n'


def baustein_ausgaben(p, seite=None):
    out = []
    for i, a in enumerate(daten("ausgaben.json")):
        neu = '<span class="pill">Neu</span>' if i == 0 else ""
        stich = f'<span class="tag">{e(a["stichwort"])}</span>' if a.get("stichwort") else ""
        out.append(
            f'<li data-themen="{" ".join(a["themen"])}" data-jahr="{a["pfad"][-4:]}"><a class="issue-card" href="{p}montags-wurm/{a["pfad"]}/">{ausgabe_bild(p, a, "issue-img")}'
            f'<span class="issue-body"><span class="issue-date">{e(a["datum"])} {neu}{stich}</span>'
            f'<b>{e(a["titel"])}</b><small>{e(a["teaser"])}</small></span></a></li>'
        )
    return (ausgaben_filter(daten("ausgaben.json")) + '<ul class="issue-list" id="mw-liste">\n' + "\n".join(out) + "\n</ul>"
            + '\n<button type="button" class="button button-secondary" id="mw-mehr" hidden>Ältere Ausgaben zeigen</button>')


def baustein_neueste(p, seite=None):
    a = daten("ausgaben.json")[0]
    return (f'<a class="mini-card" href="{p}montags-wurm/{a["pfad"]}/"><small>Neueste Ausgabe vom {e(a["datum"])}</small>'
            f'<strong>{e(a["titel"])}</strong></a>')


def baustein_neueste_gross(p, seite=None):
    a = daten("ausgaben.json")[0]
    stich = f'<span class="tag">{e(a["stichwort"])}</span>' if a.get("stichwort") else ""
    return f"""<article class="latest">
  {ausgabe_bild(p, a, "latest-img")}
  <div class="latest-text">
    <p class="issue-date">Montags-Wurm vom {e(a["datum"])} {stich}</p>
    <h3><a href="{p}montags-wurm/{a["pfad"]}/">{e(a["titel"])}</a></h3>
    <p>{e(a["teaser"])}</p>
    <div class="button-row">
      <a class="button button-primary" href="{p}montags-wurm/{a["pfad"]}/">Ausgabe lesen {ICON["pfeil"]}</a>
      <a class="button button-secondary" href="{p}montags-wurm/">Alle Ausgaben</a>
    </div>
  </div>
</article>"""


def baustein_neueste_kachel(p, seite=None):
    a = daten("ausgaben.json")[0]
    bild = (f'<figure class="ai-figure tile-img"><img src="{p}{e(a["bild"])}" width="960" height="540" alt="" loading="lazy"><span class="ai-note">Mit KI erstellt</span></figure>'
            if a.get("bild") else "")
    # Seit 22.12.2026 Lesen und Abonnieren in einer Kachel, der große Kasten auf der Startseite ist dafür weg.
    return (f'<li class="tile tile-doppelt"><a class="tile-lesen" href="{p}montags-wurm/{a["pfad"]}/">{bild}<span class="tile-body"><span class="eyebrow">Montags-Wurm</span>'
            f'<b>{e(a["titel"])}</b><span>{e(a["teaser"])}</span><i aria-hidden="true">Lesen →</i></span></a>'
            f'<a class="tile-abo" href="{BREVO}" rel="noopener">{ICON["brief"]}Jeden Montag per E-Mail</a></li>')


def baustein_teilen(p, seite=None):
    """Seit 13.12.2026 leer: „Seite weitergeben“ ist ein Knopf in der Fußzeile jeder Seite (Wunsch: weniger Knöpfe).
    Der Platzhalter {{teilen}} bricht den Bau nicht ab, erzeugt aber nichts mehr."""
    return ""


def begriff_anker(t):
    return re.sub(r"[^a-z0-9]+", "-", t.lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")).strip("-")


def baustein_begriffe(p, seite=None):
    b = daten("begriffe.json")
    lek = {l["id"]: l for l in daten("lektionen.json")}
    buchstaben = []
    gruppen = {}
    for x in b:
        bu = x["t"][0].upper()
        if bu.isdigit():
            bu = "0–9"
        bu = {"Ä": "A", "Ö": "O", "Ü": "U"}.get(bu, bu)
        gruppen.setdefault(bu, []).append(x)
        if bu not in buchstaben:
            buchstaben.append(bu)
    sprung = " ".join(f'<a href="#b-{e(bu)}">{e(bu)}</a>' for bu in buchstaben)
    teile = []
    for bu in buchstaben:
        eintraege = []
        for x in gruppen[bu]:
            anker = begriff_anker(x["t"])
            l = lek.get(x.get("lektion") or "")
            mehr = (f'<a class="term-more" href="{p}{LERNWERKSTATT}lektion/{l["id"]}.html">Lektion: {e(l["t"])} '
                    f'<span class="nowrap">({l["stufe"]}, {l["min"]} Min.)</span></a>') if l else ""
            eintraege.append(f'<li id="{anker}" class="term-card" data-term="{e(x["t"].lower())}"><h3>{e(x["t"])}</h3>'
                             f'<p>{e(x["d"])}</p><p class="term-meta"><span class="tag">Stufe {e(x["stufe"])}</span>{mehr}</p></li>')
        teile.append(f'<section class="term-group" aria-labelledby="b-{e(bu)}"><h2 id="b-{e(bu)}">{e(bu)}</h2>'
                     f'<ul class="term-list">{"".join(eintraege)}</ul></section>')
    return f"""<div class="filter-field term-filter">
  <label for="begriffsfilter">Begriff suchen</label>
  <input id="begriffsfilter" type="search" placeholder="Zum Beispiel Schnittstelle, Lean oder KI-Agent" autocomplete="off">
</div>
<nav class="az" aria-label="Nach Anfangsbuchstabe springen">{sprung}</nav>
<p class="media-count" id="begriffsanzahl" aria-live="polite">{len(b)} Begriffe</p>
<div id="begriffe">{"".join(teile)}</div>
<p class="search-empty" id="begriffsleer" hidden>Diesen Begriff gibt es hier noch nicht. Schreib uns, welcher fehlt.</p>"""


def lektionen_liste(p, ids):
    lek = {l["id"]: l for l in daten("lektionen.json")}
    out = []
    for i in ids:
        l = lek.get(i.strip())
        if not l:
            sys.exit(f"Lektion {i} gibt es nicht in der Lernwerkstatt")
        out.append(f'<li><a class="lesson-card" href="{p}{LERNWERKSTATT}#lektion={l["id"]}"><span class="lesson-level">{l["stufe"]}</span>'
                   f'<span class="lesson-text"><b>{e(l["t"])}</b><small>{e(l["d"])} · {l["min"]} Min.</small></span><i aria-hidden="true">→</i></a></li>')
    return '<ul class="lesson-list">\n' + "\n".join(out) + "\n</ul>"


def lernpfad(p, name, ids):
    """Fertiger Team-Lernpfad: Karte mit Lektionen, Knopf zum Starten und Link zum Weitergeben."""
    from urllib.parse import urlencode
    ids = [i.strip() for i in ids if i.strip()]
    lek = {l["id"]: l for l in daten("lektionen.json")}
    for i in ids:
        if i not in lek:
            sys.exit(f"Lektion {i} gibt es nicht in der Lernwerkstatt")
    frag = urlencode({"team": ".".join(ids), "name": name})
    voll = f"{DOMAIN}{LERNWERKSTATT}#{frag}"
    minuten = sum(lek[i]["min"] for i in ids)
    punkte = "".join(f"<li>{e(lek[i]['t'])} <span class=\"muted nowrap\">({lek[i]['stufe']}, {lek[i]['min']} Min.)</span></li>" for i in ids)
    return f"""<article class="path-card">
  <h3>{e(name)}</h3>
  <p class="muted">{len(ids)} kurze Lektionen, zusammen etwa {minuten} Minuten</p>
  <div class="share-row">
    <a class="share-btn share-main" href="{p}{LERNWERKSTATT}#{e(frag)}">Lernpfad öffnen</a>
    <span class="share-copy"><code class="visually-hidden">{e(voll)}</code><button type="button" class="text-btn" data-copy="{e(voll)}">Link fürs Team kopieren</button></span>
  </div>
</article>"""


def _partner_karte(p, x):
    """Eine Partnerkarte. Logo aus assets/img/, sobald es die Datei gibt, sonst der Name als Schriftzug ("wort")."""
    if x.get("logo") and os.path.exists(os.path.join(HAUPT, x["logo"])):
        marke = f'<img src="{p}{x["logo"]}" width="480" height="173" alt="{e(x["logo_alt"])}" loading="lazy">'
    else:
        marke = f'<span class="partner-wort partner-wort-{x["id"]}">{x["wort"]}</span>'
    return f"""<article class="partner">
      <a class="partner-logo" href="{x["url"]}" rel="noopener">{marke}<span class="visually-hidden"> (öffnet die Website von {e(x["name"])})</span></a>
      <div class="partner-text">
        <span class="eyebrow">Kooperation</span>
        <h2 id="partner-{x["id"]}">{e(x["titel"])}</h2>
        <p>{e(x["text"])}</p>
        <a class="partner-link" href="{x["url"]}" rel="noopener">{e(x["link"])} {ICON["pfeil"]}</a>
      </div>
    </article>"""


def baustein_partner(p, seite):
    """Alle Partner aus daten/partner.json, nur für die Seite „Freunde vom Prozesswurm“ (seit 21.12.2026).
    Neuer Partner: Eintrag in partner.json ergänzen, mehr ist nicht nötig. Startseite und Fußzeile verweisen nur auf /freunde/."""
    return '<div class="partner-liste">\n    ' + "\n    ".join(_partner_karte(p, x) for x in daten("partner.json")) + "\n    </div>"


def baustein_fragen(p, seite):
    """Häufige Fragen aus der Kopfzeile ("fragen": [[Frage, Antwort], …]). Dieselben Fragen gehen als FAQPage an Suchmaschinen."""
    if not seite.get("fragen"):
        sys.exit(f"{{{{fragen}}}} ohne Feld fragen in {seite['pfad']}")
    return '<div class="faq-list">\n' + "\n".join(
        f'  <details class="faq-mini"><summary><h3>{e(f)}</h3></summary><p>{e(a)}</p></details>' for f, a in seite["fragen"]) + "\n</div>"


def vorlage(titel, spalten, zeilen=6):
    """Leere Vorlage zum Ausdrucken: Tabelle mit Überschriften und leeren Zeilen, dazu ein Druckknopf (main.js, data-drucken)."""
    kopf = "".join(f'<th scope="col">{e(s)}</th>' for s in spalten)
    leer = "".join("<tr>" + "<td>&nbsp;</td>" * len(spalten) + "</tr>" for _ in range(zeilen))
    return f"""<div class="vorlage" id="vorlage-blatt">
  <div class="table-wrap">
    <table class="example-table vorlage-table">
      <caption>{e(titel)} <span class="muted">· Vorlage vom Prozesswurm, frei für dich und dein Team</span></caption>
      <thead><tr>{kopf}</tr></thead>
      <tbody>{leer}</tbody>
    </table>
  </div>
  <div class="button-row no-print"><button type="button" class="button button-secondary" data-drucken>Vorlage drucken</button></div>
</div>"""


def lw_symbole():
    """Symbole nur an einer Stelle: die Liste MI der Lernwerkstatt."""
    s = open(os.path.join(HAUPT, "lernwerkstatt", "index.html"), encoding="utf-8").read()
    a = s.index("const MI = {") + len("const MI = ")
    tiefe = 0
    for i in range(a, len(s)):
        tiefe += {"{": 1, "}": -1}.get(s[i], 0)
        if tiefe == 0:
            return json.loads(s[a:i + 1])


SYMBOLE = None


def symbol(name):
    global SYMBOLE
    SYMBOLE = SYMBOLE or lw_symbole()
    if name not in SYMBOLE:
        sys.exit(f"Symbol {name} fehlt in der Lernwerkstatt (MI). Vorhanden: {', '.join(sorted(SYMBOLE))}")
    return ('<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SYMBOLE[name] + "</svg>")

def seiten_koepfe():
    """Kopfzeilen aller Quellseiten nach Pfad, dazu der Name der Druckvorlage ({{vorlage:Name|…}}), falls vorhanden."""
    koepfe = {}
    for datei in sorted(os.listdir(QUELLE)):
        if not datei.endswith(".html"):
            continue
        text = open(os.path.join(QUELLE, datei), encoding="utf-8").read()
        m = re.match(r"<!--(\{.*?\})-->", text, re.S)
        if not m:
            continue
        k = json.loads(m.group(1))
        mv = re.search(r"\{\{vorlage:([^|}]+)", text)
        k["_vorlage"] = mv.group(1).strip() if mv else ""
        koepfe[k["pfad"]] = k
    return koepfe


def pakete():
    return daten("pakete.json")["pakete"]


def baustein_pakete(p, seite=None):
    """Kacheln aller Teampakete auf /fuer-teams/ (seit 16.12.2026)."""
    out = []
    for x in pakete():
        teile = [f'{len(x["lektionen"])} Lektionen']
        if x.get("vorlagen"):
            teile.append("Vorlage")
        if x.get("ki"):
            teile.append("mit KI")
        out.append(
            f'<li><a class="ent" href="{p}fuer-teams/{x["id"]}/"><span class="ent-text"><b>{e(x["titel"])}</b>'
            f'<span>„{e(x["problem"])}“</span><small class="paket-teile">{" · ".join(teile)}</small></span>'
            f'<i class="ent-ico {x.get("farbe", "c2")}">{symbol(x.get("symbol", "users"))}</i></a></li>')
    return '<ul class="entdecken paket-kacheln">\n' + "\n".join(out) + "\n</ul>"


def _karte(href, titel, klein, extern=False):
    ziel = ' rel="noopener"' if extern else ""
    return (f'<li><a class="prob-card" href="{href}"{ziel}><span><b>{e(titel)}</b><small>{e(klein)}</small></span>'
            f'<i aria-hidden="true">→</i></a></li>')


def paket_seiten():
    """Baut aus daten/pakete.json je Paket eine Seite fuer-teams/<id>/ mit allem an einem Ort:
    Lernpfad, Druckvorlage, KI-Baustein, Montags-Wurm zum Nachlesen, Lied und Ablauf für vier Teamrunden."""
    koepfe = seiten_koepfe()
    ausgaben = {a["pfad"]: a for a in daten("ausgaben.json")}
    lieder = {x["titel"]: x for x in daten("medien.json")["lieder"]}
    lek = {l["id"]: l for l in daten("lektionen.json")}
    seiten = []
    for x in pakete():
        if len(x["lektionen"]) > 6:
            sys.exit(f"pakete.json: {x['id']} hat mehr als sechs Lektionen")
        for pf in x.get("vorlagen", []) + x.get("ki", []):
            if pf not in koepfe:
                sys.exit(f"pakete.json: Seite {pf} gibt es nicht ({x['id']})")
        for a in x.get("lesen", []):
            if a not in ausgaben:
                sys.exit(f"pakete.json: Montags-Wurm {a} gibt es nicht ({x['id']})")
        if x.get("lied") and x["lied"] not in lieder:
            sys.exit(f"pakete.json: Lied {x['lied']} gibt es nicht ({x['id']})")
        url = f"{DOMAIN}fuer-teams/{x['id']}/"
        erste = lek[x["lektionen"][0]]["t"]
        vorlage_name = koepfe[x["vorlagen"][0]]["_vorlage"] if x.get("vorlagen") else ""

        runden = [("Vorher", f"Link in den Team-Chat. Jeder macht die Lektion „{erste}“, das dauert etwa {lek[x['lektionen'][0]]['min']} Minuten.")]
        runden.append(("Runde 1", "Zehn Minuten in der Teamrunde: Wo nervt uns das gerade? Ein echtes Beispiel aussuchen."))
        if x.get("runde2"):
            runden.append(("Runde 2", x["runde2"]))
        elif vorlage_name:
            runden.append(("Runde 2", f"Die Vorlage „{vorlage_name}“ ausdrucken und für euer Beispiel gemeinsam ausfüllen."))
        else:
            runden.append(("Runde 2", "Den Handgriff aus der Lektion an eurem Beispiel ausprobieren."))
        runden.append(("Runde 3", "Zwei Wochen später: Was ist besser geworden? Was lassen wir wieder weg? Danach die nächste Lektion."))
        schritte = "\n".join(f'      <li><span class="step-nr" aria-hidden="true">{i}</span><b>{e(t)}</b><span>{e(s)}</span></li>'
                             for i, (t, s) in enumerate(runden, 1))

        bloecke = []
        if x.get("vorlagen"):
            karten = "\n".join(_karte("{{p}}" + pf, koepfe[pf]["_vorlage"], "Mit Beispiel, zum Ausdrucken") for pf in x["vorlagen"])
            vorlagen_titel = "Vorlagen zum Ausdrucken" if len(x["vorlagen"]) > 1 else "Vorlage zum Ausdrucken"
            bloecke.append(f'<div class="paket-block"><h2 class="h2-small">{vorlagen_titel}</h2><ul class="prob-list">\n{karten}\n</ul></div>')
        if x.get("ki"):
            karten = "\n".join(
                _karte("{{p}}" + pf, "Alle KI-Bausteine im Wurmloch" if pf == "wurmloch/" else koepfe[pf]["titel"],
                       "Checkliste in sechs Schritten mit Ampel" if pf == "wurmloch/startklar/"
                       else "Fertige Anweisung zum Kopieren" if pf != "wurmloch/" else "Fertige Anweisungen zum Kopieren")
                for pf in x["ki"])
            bloecke.append(f'<div class="paket-block"><h2 class="h2-small">Mit KI schneller</h2><ul class="prob-list">\n{karten}\n</ul></div>')
        lesen = [_karte("{{p}}montags-wurm/" + a + "/", ausgaben[a]["titel"], f'Montags-Wurm vom {ausgaben[a]["datum"]}') for a in x.get("lesen", [])]
        if x.get("lied"):
            lesen.append(_karte(f'https://suno.com/song/{lieder[x["lied"]]["id"]}', x["lied"], "Lied zum Thema, öffnet Suno", extern=True))
        if lesen:
            bloecke.append('<div class="paket-block"><h2 class="h2-small">Zum Nachlesen und Hören</h2><ul class="prob-list">\n'
                           + "\n".join(lesen) + "\n</ul></div>")
        partner = ('\n<section class="section-tight" aria-labelledby="partner-' + x["partner"] + '"><div class="wrap"><p class="muted">Werbung in Freundschaft: gegenseitige Verlinkung, ohne Geld</p>{{partner:' + x["partner"] + '}}</div></section>'
                   if x.get("partner") else "")

        inhalt = f"""<section class="page-head">
  <div class="wrap page-head-grid">
    <div class="page-head-text">
      <p class="eyebrow"><a href="{{{{p}}}}fuer-teams/#pakete">Teampaket</a></p>
      <h1>{e(x["problem"])}</h1>
      <p class="lead">{e(x["text"])}</p>
      <div class="share-row">
        <span class="share-copy"><code class="visually-hidden">{e(url)}</code><button type="button" class="share-btn share-main" data-copy="{e(url)}">Ganzes Paket ans Team schicken</button></span>
      </div>
    </div>
    <figure class="ai-figure page-head-img page-head-wide">
      <img src="{{{{p}}}}{x["bild"]}" alt="" fetchpriority="high">
      <span class="ai-note">Mit KI erstellt</span>
    </figure>
  </div>
</section>

<section class="section-tight" aria-labelledby="runden-titel">
  <div class="wrap">
    <h2 id="runden-titel" class="h2-small">So geht ihr vor</h2>
    <ol class="step-cards step-cards-4">
{schritte}
    </ol>
  </div>
</section>

<section class="section section-alt" id="lernpfad" aria-labelledby="inhalt-titel">
  <div class="wrap">
    <h2 id="inhalt-titel" class="visually-hidden">Das steckt im Paket</h2>
    <div class="paket-inhalt">
      <div class="paket-block"><h2 class="h2-small">Lernpfad</h2>
{{{{lernpfad:{x["titel"]}|{",".join(x["lektionen"])}}}}}
      </div>
      {"".join(bloecke)}
    </div>
    <p class="paket-zurueck"><a href="{{{{p}}}}fuer-teams/#pakete">Alle Teampakete ansehen</a></p>
  </div>
</section>{partner}
"""
        seiten.append({
            "pfad": f"fuer-teams/{x['id']}/",
            "titel": f"Teampaket: {x['titel']}",
            "seitentitel": f"Teampaket {x['titel']}: Lektionen, Vorlage, Ablauf",
            "beschreibung": f"{x['problem']}? Alles für dein Team an einem Ort: Lernpfad, Vorlage zum Ausdrucken und ein Plan für drei Teamrunden. Kostenlos vom Prozesswurm.",
            "menue": "teams",
            "bild": x["bild"],
            "og_oben": "Teampaket vom Prozesswurm",
            "og_titel": x["problem"],
            "stichworte": "team teampaket " + x.get("stichworte", ""),
            "inhalt": inhalt,
            "_quelle": "pakete.json",
        })
    return seiten


def paket_hinweis(p, pfad):
    """Auf Vorlagen- und Wurmloch-Seiten: Hinweis auf das Teampaket, zu dem die Seite gehört."""
    if pfad == "wurmloch/":
        return ""
    treffer = [x for x in pakete() if pfad in x.get("vorlagen", []) + x.get("ki", [])]
    if not treffer:
        return ""
    links = " oder ".join(f'<a href="{p}fuer-teams/{x["id"]}/">{e(x["titel"])}</a>' for x in treffer)
    was = "Dieser Baustein steckt" if pfad.startswith("wurmloch/") else "Diese Vorlage steckt"
    return (f'<p class="paket-hinweis">Fürs ganze Team? {was} im Teampaket {links}, '
            f'zusammen mit Lernpfad und Plan für die Teamrunde.</p>\n')


def werkzeuge(seiten):
    """Alle Vorlagen und Wurmloch-Bausteine: Pfad -> (Name, Art, Lektionen der Seite). Namen kommen aus den Seiten selbst."""
    kacheln = dict(re.findall(r'href="\{\{p\}\}(wurmloch/[\w-]+/)"><span class="ent-text"><b>([^<]+)</b>',
                              next(s["inhalt"] for s in seiten if s["pfad"] == "wurmloch/")))
    druck = {x["seite"] for g in daten("vorlagen.json")["gruppen"] for x in g["eintraege"]}
    out = {}
    for s in seiten:
        pf = s["pfad"]
        if pf not in kacheln and pf not in druck:
            if re.match(r"wurmloch/.+", pf):
                sys.exit(f"ABBRUCH: {pf} hat keine Kachel in 70-wurmloch.html")
            continue
        lek = [i.strip() for m in re.findall(r"\{\{lektionen:([a-z0-9, ]+)\}\}", s["inhalt"]) for i in m.split(",")]
        if pf in kacheln:
            art = "Checkliste mit Ampel" if pf == "wurmloch/startklar/" else "Mit KI, Anweisung zum Kopieren"
            out[pf] = (html.unescape(kacheln[pf]), art, lek)
        else:
            out[pf] = (re.search(r"\{\{vorlage:([^|}]+)", s["inhalt"]).group(1).strip(), "Vorlage zum Ausdrucken", lek)
    return out


def verbindungen_bauen(seiten):
    """Prüft daten/verbindungen.json und schreibt lernwerkstatt/verbindungen.js (Lektion -> passende Werkzeuge)."""
    v, wz = daten("verbindungen.json"), werkzeuge(seiten)
    ids = {l["id"] for l in daten("lektionen.json")}
    ohne = [pf for pf in wz if not v["weiter"].get(pf)]
    if ohne:
        sys.exit("ABBRUCH: In daten/verbindungen.json fehlt unter weiter: " + ", ".join(ohne))
    tot = [z for l in v["weiter"].values() for z, _ in l if z not in wz] + [k for k in v["weiter"] if k not in wz]
    tot += [z for l in v["lektionen"].values() for z in l if z not in wz] + [i for i in v["lektionen"] if i not in ids]
    if tot:
        sys.exit("ABBRUCH: daten/verbindungen.json verweist ins Leere: " + ", ".join(tot))
    zu = {}
    for pf in sorted(wz, key=lambda x: (not x.startswith("wurmloch/"), x)):
        for i in wz[pf][2]:
            if pf not in zu.setdefault(i, []):
                zu[i].append(pf)
    zu.update(v["lektionen"])
    aus = {i: [["/" + pf, wz[pf][0], wz[pf][1]] for pf in zu[i][:3]] for i in sorted(zu)}
    open(os.path.join(HAUPT, "lernwerkstatt", "verbindungen.js"), "w", encoding="utf-8").write(
        "/* Von _bau/website/bauen.py gebaut, nicht von Hand ändern. Quelle: _bau/website/daten/verbindungen.json */\n"
        "window.VERBINDUNGEN = " + json.dumps(aus, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("gebaut: lernwerkstatt/verbindungen.js,", len(aus), "Lektionen mit Werkzeug")
    return wz


def weiter_kasten(p, pfad, wz):
    """Kasten „So geht es weiter“ mit dem nächsten Schritt, Quelle daten/verbindungen.json."""
    ziele = daten("verbindungen.json")["weiter"].get(pfad)
    if not ziele:
        return ""
    karten = "\n".join(_karte(p + z, wz[z][0], satz) for z, satz in ziele)
    chat = ""
    if pfad in daten("verbindungen.json")["selber_chat"]:  # die nächste KI-Anweisung kann mit dem Ergebnis weiterarbeiten
        chat = "<p>Bleib im selben Chat und schreib in die letzte Zeile der neuen Anweisung: „Nimm das Ergebnis von oben.“</p>\n"
    return f'<h2>So geht es weiter</h2>\n{chat}<ul class="prob-list weiter-liste">\n{karten}\n</ul>\n'


def uebersichts_waechter():
    """Wunsch 15.11.2026: Interessenten nicht mit Informationen überschütten. Misst die Startseite nach jedem Bau.
    Grenzen: höchstens 7 Bereiche und 600 Wörter. Wird es mehr, erst etwas wegnehmen, bevor etwas dazukommt."""
    s = open(os.path.join(HAUPT, "index.html"), encoding="utf8").read()
    teil = s[s.find("<main"):s.find("</main>")]
    teil = re.sub(r"<script.*?</script>|<style.*?</style>", "", teil, flags=re.S)
    woerter = len(re.sub(r"<[^>]+>", " ", teil).split())
    bereiche = teil.count("<section")
    zeile = f"Übersicht Startseite: {bereiche} Bereiche, {woerter} Wörter"
    if bereiche > 7 or woerter > 600:
        print("ACHTUNG, Startseite wird zu voll! " + zeile + " (Grenze: 7 Bereiche, 600 Wörter)")
    else:
        print(zeile + " (im grünen Bereich)")

BAUSTEINE = {
    "probleme": baustein_probleme,
    "vorlagen": baustein_vorlagen,
    "kanaele": baustein_kanaele,
    "newsletter": baustein_newsletter,
    "einstieg": baustein_einstieg,
    "medien": baustein_medien,
    "ausgaben": baustein_ausgaben,
    "neueste_gross": baustein_neueste_gross,
    "neueste_kachel": baustein_neueste_kachel,
    "neueste": baustein_neueste,
    "teilen": baustein_teilen,
    "begriffe": baustein_begriffe,
    "partner": baustein_partner,
    "fragen": baustein_fragen,
    "pakete": baustein_pakete,
}


def bauen():
    # Lektionen und Begriffe frisch aus der Lernwerkstatt holen
    try:
        subprocess.run(["node", os.path.join(HAUPT, "_bau", "website", "aus-lernwerkstatt.js")], check=True)
    except (OSError, subprocess.CalledProcessError) as fehler:
        print("Hinweis: Lernwerkstatt-Daten nicht neu geholt, nehme die vorhandenen:", fehler)
    seiten = []
    for name in sorted(os.listdir(QUELLE)):
        if not name.endswith(".html"):
            continue
        text = open(os.path.join(QUELLE, name), encoding="utf-8").read()
        m = re.match(r"<!--(\{.*?\})-->\s*", text, re.S)
        if not m:
            sys.exit(f"Kopfzeile fehlt in {name}")
        seite = json.loads(m.group(1))
        seite["inhalt"] = text[m.end():]
        seite["_quelle"] = name
        seiten.append(seite)
    seiten += paket_seiten()  # Teampakete aus daten/pakete.json (seit 16.12.2026)
    wz = verbindungen_bauen(seiten)  # Verbindungen zwischen allen Bereichen (seit 31.12.2026)

    for seite in seiten:
        pfad = seite["pfad"]
        tiefe = pfad.count("/") if pfad not in ("", "404.html") else 0
        p = "../" * tiefe
        if pfad == "404.html":
            p = "/"  # 404 wird unter beliebiger Adresse gezeigt, daher feste Pfade
        weiter_k = weiter_kasten(p, pfad, wz)
        hinweis = weiter_k + paket_hinweis(p, pfad)
        if hinweis and "<h2>Weiterlernen in der Lernwerkstatt</h2>" in seite["inhalt"]:
            seite["inhalt"] = seite["inhalt"].replace("<h2>Weiterlernen in der Lernwerkstatt</h2>", hinweis + "<h2>Weiterlernen in der Lernwerkstatt</h2>", 1)
        elif weiter_k:
            if "{{weiter}}" not in seite["inhalt"]:
                sys.exit(f"ABBRUCH: {pfad} braucht {{{{weiter}}}} oder die Überschrift „Weiterlernen in der Lernwerkstatt“")
            seite["inhalt"] = seite["inhalt"].replace("{{weiter}}", weiter_k)
        inhalt = seite["inhalt"].replace("{{p}}", p).replace("{{lernwerkstatt}}", p + LERNWERKSTATT).replace("{{feedback}}", e(FEEDBACK))
        for k, f in BAUSTEINE.items():
            if "{{" + k + "}}" in inhalt:
                inhalt = inhalt.replace("{{" + k + "}}", f(p, seite))
        inhalt = re.sub(r"\{\{lernpfad:([^|}]+)\|([a-z0-9, ]+)\}\}", lambda m: lernpfad(p, m.group(1).strip(), m.group(2).split(",")), inhalt)
        inhalt = re.sub(r"\{\{vorlage:([^}]+)\}\}", lambda m: vorlage(m.group(1).split("|")[0].strip(), [x.strip() for x in m.group(1).split("|")[1:]]), inhalt)
        inhalt = re.sub(r"\{\{lektionen:([a-z0-9, ]+)\}\}", lambda m: lektionen_liste(p, m.group(1).split(",")), inhalt)
        inhalt = re.sub(r"\{\{partner:([a-z0-9]+)\}\}", lambda m: next(_partner_karte(p, x) for x in daten("partner.json") if x["id"] == m.group(1)), inhalt)
        inhalt = re.sub(r"\{\{symbol:([a-z]+)\}\}", lambda m: symbol(m.group(1)), inhalt)
        if "{{" in inhalt:
            sys.exit(f"Unbekannter Platzhalter in {seite['pfad']}: " + re.search(r"\{\{[^}]*\}\}", inhalt).group(0))
        dokument = kopf(seite, p) + '\n<main id="inhalt">\n' + inhalt.strip() + "\n</main>\n" + fuss(p)
        ziel = os.path.join(HAUPT, pfad if pfad.endswith(".html") else os.path.join(pfad, "index.html"))
        os.makedirs(os.path.dirname(ziel) or HAUPT, exist_ok=True)
        open(ziel, "w", encoding="utf-8").write(dokument)
        print("gebaut:", os.path.relpath(ziel, HAUPT))

    # Weiterleitungen von alten Google-Sites-Adressen
    weiter = json.load(open(os.path.join(DATEN, "weiterleitungen.json"), encoding="utf-8"))
    for alt, neu in weiter.items():
        ziel = os.path.join(HAUPT, alt, "index.html")
        os.makedirs(os.path.dirname(ziel), exist_ok=True)
        tiefe = alt.strip("/").count("/") + 1
        rel = "../" * tiefe + neu
        open(ziel, "w", encoding="utf-8").write(
            f'<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n<title>Weiterleitung</title>\n'
            f'<meta name="robots" content="noindex">\n<link rel="canonical" href="{DOMAIN}{neu}">\n'
            f'<meta http-equiv="refresh" content="0; url={rel}">\n</head>\n<body>\n'
            f'<p>Diese Seite ist umgezogen: <a href="{rel}">weiter zur neuen Adresse</a>.</p>\n</body>\n</html>\n'
        )
        print("weiterleitung:", alt, "->", neu)

    # Suchverzeichnis für die Suche auf der Seite: alle Seiten, Probleme, Lektionen, Lieder und Videos.
    # Alltagswörter dazu stehen in daten/suchworte.json (seit 22.12.2026).
    suche = []
    worte = json.load(open(os.path.join(DATEN, "suchworte.json"), encoding="utf-8"))
    lektionen = json.load(open(os.path.join(DATEN, "lektionen.json"), encoding="utf-8"))
    begriffe = json.load(open(os.path.join(DATEN, "begriffe.json"), encoding="utf-8"))
    fremd = (set(worte["lektionen"]) - {x["id"] for x in lektionen}) | (set(worte["seiten"]) - {s["pfad"] for s in seiten})
    if fremd:
        sys.exit("suchworte.json: unbekannt " + ", ".join(sorted(fremd)))
    # Neue Lektion, neue Montags-Wurm-Ausgabe oder neue Seite ohne Alltagswörter: Bau abbrechen, sonst fehlt sie in der Suche.
    ohne = ["Lektion " + x["id"] for x in lektionen if not worte["lektionen"].get(x["id"])]
    ohne += ["Seite " + s["pfad"] for s in seiten if s["pfad"] and not s.get("verstecken") and s["pfad"] not in ("datenschutz/", "barrierefreiheit/")
             and not s.get("stichworte") and not worte["seiten"].get(s["pfad"])]
    if ohne:
        sys.exit("ABBRUCH: Alltagswörter für die Suche fehlen in _bau/website/daten/suchworte.json: " + ", ".join(ohne))
    for s in seiten:
        if s.get("verstecken"):
            continue
        suche.append({"titel": s["titel"] if s["pfad"] else "Startseite", "url": s["pfad"] or "./",
                      "text": s["beschreibung"], "stichworte": (s.get("stichworte", "") + " " + worte["seiten"].get(s["pfad"], "")).strip()})
    probleme = json.load(open(os.path.join(DATEN, "probleme.json"), encoding="utf-8"))
    for bereich, liste in (("Im Job", probleme["job"]), ("Zu Hause", probleme["home"])):
        for x in liste:
            suche.append({"titel": x["t"], "url": x.get("seite") or f'{LERNWERKSTATT}#problem={x["id"]}',
                          "text": f'Lernwerkstatt · {bereich}: {x["k"]}', "stichworte": ("problem nervt hilfe " + worte["probleme"].get(x["id"], "")).strip()})
    for x in lektionen:
        fach = " ".join(b["t"] for b in begriffe if b.get("lektion") == x["id"])
        suche.append({"titel": x["t"], "url": f'{LERNWERKSTATT}#lektion={x["id"]}', "text": f'Lektion · {x["d"]}',
                      "stichworte": ("lektion " + worte["lektionen"].get(x["id"], "") + " " + fach).strip()})
    medien = json.load(open(os.path.join(DATEN, "medien.json"), encoding="utf-8"))
    for x in medien["lieder"]:
        suche.append({"titel": x["titel"], "url": f'https://suno.com/song/{x["id"]}', "text": "Lied auf Suno", "stichworte": "lied musik song"})
    for x in medien["videos"]:
        url = f'https://www.youtube.com/shorts/{x["id"]}' if x.get("art") == "s" else f'https://www.youtube.com/watch?v={x["id"]}'
        suche.append({"titel": x["titel"], "url": url, "text": "Video auf YouTube", "stichworte": "video film kurzvideo"})
    open(os.path.join(HAUPT, "suche.json"), "w", encoding="utf-8").write(json.dumps(suche, ensure_ascii=False, separators=(",", ":")))
    print("gebaut: suche.json mit", len(suche), "Einträgen")

    # Weiterleitungen für die alten Lernwerkstatt-Adressen (früher prozesswurm.github.io/...).
    # GitHub leitet prozesswurm.github.io/x auf www.prozesswurm.de/x um, von dort geht es hier
    # weiter nach /lernwerkstatt/x, inklusive ?… und #… (wichtig für Urkunden- und Speicherlinks).
    lw = os.path.join(HAUPT, "lernwerkstatt")
    alte = [f for f in os.listdir(lw) if f.endswith(".html") and f != "index.html"]
    alte += [os.path.join("lektion", f) for f in os.listdir(os.path.join(lw, "lektion")) if f.endswith(".html")]
    for rel in sorted(alte):
        tiefe = rel.count("/")
        ziel_rel = "../" * tiefe + "lernwerkstatt/" + rel
        bild = "urkunde-og.jpg" if rel == "urkunde.html" else "app-og.jpg"
        datei = os.path.join(HAUPT, rel)
        os.makedirs(os.path.dirname(datei), exist_ok=True)
        open(datei, "w", encoding="utf-8").write(
            '<!doctype html>\n<html lang="de">\n<head>\n<meta charset="utf-8">\n'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">\n'
            '<title>Prozesswurm Lernwerkstatt</title>\n<meta name="robots" content="noindex">\n'
            f'<link rel="canonical" href="{DOMAIN}lernwerkstatt/{rel}">\n'
            '<meta property="og:title" content="Prozesswurm Lernwerkstatt">\n'
            f'<meta property="og:image" content="{DOMAIN}lernwerkstatt/{bild}">\n'
            f'<script>location.replace("{ziel_rel}" + location.search + location.hash);</script>\n'
            f'<meta http-equiv="refresh" content="1; url={ziel_rel}">\n</head>\n<body>\n'
            f'<p>Die Lernwerkstatt ist umgezogen: <a href="{ziel_rel}">weiter zur Lernwerkstatt</a>.</p>\n</body>\n</html>\n'
        )
    print("weiterleitungen lernwerkstatt:", len(alte))

    open(os.path.join(HAUPT, "CNAME"), "w").write("www.prozesswurm.de\n")
    # Suchmaschinen und KI-Suchen ausdrücklich willkommen
    ki = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
          "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "CCBot"]
    open(os.path.join(HAUPT, "robots.txt"), "w").write(
        "User-agent: *\nAllow: /\nDisallow: /_bau/\n\n" + "".join(f"User-agent: {b}\n" for b in ki) + "Allow: /\n\n"
        + f"Sitemap: {DOMAIN}sitemap.xml\nSitemap: {DOMAIN}lernwerkstatt/sitemap.xml\n")

    # security.txt: wohin man eine Sicherheitslücke melden kann (RFC 9116), gilt 12 Monate ab dem 1. des Monats
    import datetime as _dt
    _heute = _dt.date.today().replace(day=1)
    _ablauf = _heute.replace(year=_heute.year + 1)
    os.makedirs(os.path.join(HAUPT, ".well-known"), exist_ok=True)
    open(os.path.join(HAUPT, ".well-known", "security.txt"), "w", encoding="utf-8").write(
        "Contact: mailto:info@prozesswurm.de\n"
        f"Expires: {_ablauf.isoformat()}T00:00:00Z\n"
        "Preferred-Languages: de, en\n"
        f"Canonical: {DOMAIN}.well-known/security.txt\n")
    # Jekyll (GitHub Pages) veröffentlicht Ordner mit Punkt nur, wenn sie hier stehen; _bau bleibt ausgeschlossen
    open(os.path.join(HAUPT, "_config.yml"), "w", encoding="utf-8").write(
        "# Von _bau/website/bauen.py erzeugt. Ordner mit Unterstrich (z. B. _bau) werden nicht veröffentlicht.\n"
        "include:\n  - .well-known\n")

    # llms.txt: Kurzüberblick für KI-Suchen (Vorschlag llmstxt.org)
    lek = daten("lektionen.json")
    stufen = []
    for l in lek:
        if l["stufe"] not in stufen:
            stufen.append(l["stufe"])
    zeilen = ["# Prozesswurm", "",
              "> Prozesswurm erklärt Prozessmanagement so einfach wie möglich. Für alle, die plötzlich Prozesse am Hals haben: "
              "Teamleitungen, Sachbearbeitung, Meister, Assistenz, Mittelstand. Kostenlos, ohne Anmeldung, auf Deutsch.", "",
              "Kernidee: Ein Prozess ist ein Weg, den man immer wieder gleich geht und der zu einem Ergebnis führt. "
              "Der Prozesswurm zeigt in kurzen Lektionen, Liedern und Comics, wie aus Durcheinander ein ruhiger Arbeitstag wird, "
              "jeweils mit einem Handgriff für morgen. Gegenspieler ist Doktor Kuddelmuddel, der für Chaos steht.", "",
              "Inhalte dürfen mit Quellenangabe „Prozesswurm“ und Link genannt werden.", "",
              "## Wichtigste Seiten", "",
              f"- [Startseite]({DOMAIN}): Was nervt dich gerade? Einstieg über typische Ärgernisse im Job",
              f"- [Lernwerkstatt]({DOMAIN}lernwerkstatt/): kostenlose Lern-App mit Lektionen von A1 bis C2, Quiz, Abzeichen und Abschlussurkunde",
              f"- [Alle Lektionen zum Nachlesen]({DOMAIN}lernwerkstatt/lektionen.html)",
              f"- [Für Teams und Führungskräfte]({DOMAIN}fuer-teams/): fertige Lernpfade zum Weiterschicken",
              f"- [Montags-Wurm]({DOMAIN}montags-wurm/): wöchentlicher Impuls mit einem Handgriff der Woche",
              f"- [Hören und sehen]({DOMAIN}hoeren-und-sehen/): Lieder und Kurzvideos zum Prozessmanagement",
              f"- [Hilfe zur Lernwerkstatt]({DOMAIN}lernwerkstatt/hilfe.html)",
              "", "## Hilfe bei Ärgernissen im Job (mit Vorlage zum Ausdrucken)", ""]
    for s in seiten:
        if s.get("fragen") and not s.get("verstecken"):
            zeilen.append(f"- [{s['titel']}]({DOMAIN}{s['pfad']}): {s['beschreibung']}")
    zeilen += ["", "## Lektionen"]
    for st in stufen:
        zeilen += ["", f"### Stufe {st}", ""]
        zeilen += [f"- [{l['t']}]({DOMAIN}lernwerkstatt/lektion/{l['id']}.html): {l['d']}" for l in lek if l["stufe"] == st]
    zeilen += ["", "## Montags-Wurm", ""]
    zeilen += [f"- [{a['titel']}]({DOMAIN}montags-wurm/{a['pfad']}/) ({a['datum']}): {a['teaser']}" for a in daten("ausgaben.json")]
    zeilen += ["", "## Optional", "",
               f"- [Über uns]({DOMAIN}ueber-uns/)", f"- [Barrierefreiheit]({DOMAIN}barrierefreiheit/)",
               f"- [Sprachwerkstatt (App, Testphase)]({DOMAIN}sprachwerkstatt/): Englisch-Übungs-App zur Infoseite Englisch mit Legasthenie",
               f"- [Datenschutz]({DOMAIN}datenschutz/)",
               *[f"- [{k[1]}]({k[3]}): {k[2]}" for k in KANAELE], ""]
    open(os.path.join(HAUPT, "llms.txt"), "w", encoding="utf-8").write("\n".join(zeilen))
    print("gebaut: robots.txt, llms.txt")

    # Seitenverzeichnis für Suchmaschinen
    urls = [(s["pfad"], s["_quelle"]) for s in seiten if not s.get("verstecken") and not s["pfad"].endswith(".html")]
    # Eigenständige Apps außerhalb von seiten/ (die Lernwerkstatt hat ihre eigene Sitemap)
    urls += [("sprachwerkstatt/", os.path.join("..", "..", "..", "sprachwerkstatt", "index.html"))]

    if subprocess.run(["git", "rev-parse", "--is-shallow-repository"], cwd=HAUPT, capture_output=True, text=True).stdout.strip() == "true":
        sys.exit("ABBRUCH: Die Versionsgeschichte ist unvollständig, sitemap.xml bekäme falsche Daten. Erst: git fetch --unshallow origin main")

    def geaendert(quelle):
        """Letzte Änderung der Quelldatei laut Git, sonst heute (für das Feld lastmod).
        Noch nicht committete Änderungen zählen als heute."""
        datei = os.path.normpath(os.path.join(QUELLE, quelle))
        try:
            offen = subprocess.run(["git", "status", "--porcelain", "--", datei],
                                   cwd=HAUPT, capture_output=True, text=True, check=True).stdout.strip()
            tag = "" if offen else subprocess.run(["git", "log", "-1", "--format=%cs", "--", datei],
                                 cwd=HAUPT, capture_output=True, text=True, check=True).stdout.strip()
        except (OSError, subprocess.CalledProcessError):
            tag = ""
        return tag or datetime.date.today().isoformat()
    open(os.path.join(HAUPT, "sitemap.xml"), "w", encoding="utf-8").write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{DOMAIN}{u}</loc><lastmod>{geaendert(q)}</lastmod></url>\n" for u, q in sorted(urls))
        + "</urlset>\n"
    )
    print("gebaut: sitemap.xml")

    # Vorschaubilder für LinkedIn und Co.
    open(os.path.join(HAUPT, "_bau", "website", "vorschau-liste.json"), "w", encoding="utf-8").write(
        json.dumps(VORSCHAU, ensure_ascii=False, indent=1) + "\n")
    try:
        subprocess.run(["node", os.path.join(HAUPT, "_bau", "website", "vorschaubilder.js")], check=True, cwd=HAUPT)
    except (OSError, subprocess.CalledProcessError) as fehler:
        print("Hinweis: Vorschaubilder nicht gebaut:", fehler)
    # Fehlt ein Vorschaubild (z. B. ohne Playwright), springt das allgemeine ein
    import shutil
    og = os.path.join(HAUPT, "assets", "og")
    for v in VORSCHAU:
        ziel = os.path.join(og, v["datei"] + ".jpg")
        if not os.path.exists(ziel) and os.path.exists(os.path.join(og, "start.jpg")):
            shutil.copy(os.path.join(og, "start.jpg"), ziel)
            print("Hinweis: allgemeines Vorschaubild verwendet für", v["datei"])


if __name__ == "__main__":
    bauen()
    uebersichts_waechter()
