/* Startklar-Liste (wurmloch/startklar/, seit 17.12.2026)
   Schritt 1 Umfang (klein, Umbau, neu), Schritt 2 Risiko-Check, Schritt 3 Liste mit Gewichtung
   (Muss 3, Sollte 2, Kann 1) und Ampel. Speichert nichts, schickt nichts. Den Stand gibt es nur
   als Link zum Kopieren (#stand=…); der Teil nach # geht nie an einen Server. */
(function () {
  "use strict";
  var doc = document;
  var liste = doc.querySelector("[data-startklar]");
  if (!liste) return;
  var $ = function (s) { return doc.querySelector(s); };
  var alle = function (s, w) { return Array.prototype.slice.call((w || doc).querySelectorAll(s)); };
  var stand = $("[data-sk-stand]");
  var risikoBox = $("[data-sk-risiko]");
  var umfangBox = $("[data-sk-umfang]");
  var ergebnis = $("[data-sk-risiko-ergebnis]");
  var punkte = alle("input[type=checkbox]", liste);
  var fragen = risikoBox ? alle("[data-risiko]", risikoBox) : [];
  var radios = umfangBox ? alle("input[type=radio]", umfangBox) : [];
  var bereiche = alle(".sk-bereich", liste);
  var GRENZE = { klein: 0.6, mittel: 0.8, hoch: 0.9 };
  var NAME = { klein: "Kleines Risiko", mittel: "Mittleres Risiko", hoch: "Hohes Risiko" };
  var VORHABEN = { 1: "Kleine Änderung", 2: "Bestehenden Ablauf umbauen", 3: "Ganz neuer Ablauf" };
  var nurOffen = false;

  alle("[data-sk-stand], [data-sk-risiko-ergebnis], [data-sk-knoepfe], [data-sk-klein]").forEach(function (el) { el.hidden = false; });

  /* Ampel klebt direkt unter der Kopfzeile */
  var kopf = $(".site-header");
  function oben() { if (stand && kopf) stand.style.top = (kopf.offsetHeight + 6) + "px"; }
  oben();
  window.addEventListener("resize", oben);

  function umfang() {
    var r = radios.filter(function (x) { return x.checked; })[0];
    return r ? Number(r.value) : 3;
  }

  function risiko() {
    var ja = 0, schwer = false, stellen = [];
    fragen.forEach(function (f) {
      if (!f.checked) return;
      ja++;
      if (f.hasAttribute("data-schwer")) schwer = true;
      (f.getAttribute("data-stellen") || "").split("|").forEach(function (s) {
        if (s && stellen.indexOf(s) < 0) stellen.push(s);
      });
    });
    return { stufe: ja === 0 ? "klein" : (schwer || ja >= 3 ? "hoch" : "mittel"), ja: ja, stellen: stellen };
  }

  function li(p) { return p.closest("li"); }

  /* Gehört der Punkt bei diesem Vorhaben und Risiko auf die Liste? */
  function gilt(p, r, u) {
    var l = li(p);
    if (u >= Number(l.getAttribute("data-umfang"))) return true;
    if (r.stufe !== "klein" && l.hasAttribute("data-risikobereich")) return true;
    return r.stufe === "hoch" && p.hasAttribute("data-hoch");
  }

  function istMuss(p, r) {
    return p.getAttribute("data-prio") === "Muss" || (r.stufe === "hoch" && p.hasAttribute("data-hoch"));
  }

  function gewicht(p, r) { return istMuss(p, r) ? 3 : Number(p.getAttribute("data-gewicht")) || 1; }

  function punktText(p) {
    var kopie = p.parentNode.querySelector(".sk-text").cloneNode(true);
    alle("small", kopie).forEach(function (s) { s.remove(); });
    return (kopie.textContent || "").replace(/\s+/g, " ").trim();
  }

  function zaehleFuer(u, r) {
    var n = 0, m = 0;
    punkte.forEach(function (p) { if (gilt(p, r, u)) { n++; if (istMuss(p, r)) m++; } });
    return { n: n, m: m };
  }

  function zeichneRisiko(r, u) {
    if (!ergebnis) return;
    ergebnis.textContent = "";
    var p = doc.createElement("p");
    p.className = "sk-risiko-stufe sk-risiko-" + r.stufe;
    var b = doc.createElement("b");
    b.textContent = NAME[r.stufe];
    p.appendChild(b);
    p.appendChild(doc.createTextNode(r.stufe === "klein"
      ? ": Die verantwortliche Person gibt frei. Weitere Stellen müsst ihr nicht fragen."
      : r.stufe === "mittel"
        ? ": Diese Stellen vor dem Start fragen. Die Punkte zu Recht und Regeln sind jetzt auf eurer Liste."
        : ": Diese Stellen vor dem Start fragen. Probelauf, Rückweg und Risikoliste sind jetzt Muss."));
    ergebnis.appendChild(p);
    if (r.stellen.length) {
      var ul = doc.createElement("ul");
      r.stellen.forEach(function (s) { var x = doc.createElement("li"); x.textContent = s; ul.appendChild(x); });
      ergebnis.appendChild(ul);
    }
    var z = zaehleFuer(u, r);
    var fuss = doc.createElement("p");
    fuss.className = "sk-risiko-fuss";
    fuss.textContent = "Eure Liste: " + z.n + " Punkte, davon " + z.m + " Muss.";
    ergebnis.appendChild(fuss);
  }

  function rechne() {
    var r = risiko(), u = umfang();
    zeichneRisiko(r, u);
    alle("[data-umfang-zahl]").forEach(function (el) {
      el.textContent = zaehleFuer(Number(el.getAttribute("data-umfang-zahl")), r).n + " Punkte";
    });
    var summe = 0, erreicht = 0, mussOffen = 0, anzahl = 0, erledigt = 0;
    punkte.forEach(function (p) {
      var l = li(p), muss = istMuss(p, r), an = gilt(p, r, u);
      if (p.hasAttribute("data-hoch")) {
        l.querySelector("[data-prio-anzeige]").textContent = muss ? "Muss" : p.getAttribute("data-prio");
        l.classList.toggle("sk-jetzt-muss", muss);
      }
      l.hidden = !an || (nurOffen && p.checked);
      if (!an) return;
      var g = gewicht(p, r);
      summe += g; anzahl++;
      if (p.checked) { erreicht += g; erledigt++; } else if (muss) { mussOffen++; }
    });
    bereiche.forEach(function (d) {
      var ps = alle("input[type=checkbox]", d).filter(function (p) { return gilt(p, r, u); });
      var fertig = ps.filter(function (p) { return p.checked; }).length;
      var offenMuss = ps.some(function (p) { return !p.checked && istMuss(p, r); });
      var m = ps.filter(function (p) { return istMuss(p, r); }).length;
      d.hidden = ps.length === 0 || (nurOffen && fertig === ps.length);
      var z = d.querySelector("[data-zaehler]");
      z.textContent = fertig + "/" + ps.length;
      z.className = "sk-zaehler " + (fertig === ps.length ? "sk-z-gruen" : offenMuss ? "sk-z-rot" : "sk-z-gelb");
      var info = d.querySelector("[data-bereich-info]");
      if (info) info.textContent = ps.length + (ps.length === 1 ? " Punkt" : " Punkte") + (m ? ", davon " + m + " Muss" : "");
    });
    var anteil = summe ? erreicht / summe : 0;
    var farbe = mussOffen ? "rot" : (anteil >= GRENZE[r.stufe] ? "gruen" : "gelb");
    var ampel = $("[data-sk-ampel]");
    ampel.textContent = "";
    var punkt = doc.createElement("span");
    punkt.className = "punkt " + (farbe === "rot" ? "punkt-rot" : farbe === "gruen" ? "punkt-gruen" : "sk-punkt-gelb");
    var b = doc.createElement("b");
    b.textContent = farbe === "rot" ? "Noch nicht starten" : farbe === "gruen" ? "Startklar" : "Starten geht, mit Plan für den Rest";
    ampel.appendChild(punkt); ampel.appendChild(b);
    stand.className = "sk-stand no-print sk-stand-" + farbe;
    $("[data-sk-balken]").style.width = Math.round(anteil * 100) + "%";
    $("[data-sk-zahlen]").textContent = VORHABEN[u] + " · " + NAME[r.stufe] + " · " + erledigt + " von " + anzahl + " erledigt · " +
      (mussOffen ? mussOffen + " Muss offen" : "alle Muss erledigt") + " · " + Math.round(anteil * 100) + " von 100 Gewichtspunkten";
    $("[data-sk-naechster]").hidden = !mussOffen;
    return { r: r, u: u, farbe: farbe, anteil: anteil };
  }

  /* Zum nächsten offenen Muss-Punkt springen */
  var naechster = $("[data-sk-naechster]");
  if (naechster) naechster.addEventListener("click", function () {
    var r = risiko(), u = umfang();
    var p = punkte.filter(function (x) { return !x.checked && gilt(x, r, u) && istMuss(x, r); })[0];
    if (!p) return;
    p.closest("details").open = true;
    var l = li(p);
    var abstand = (stand ? stand.getBoundingClientRect().bottom : 80) + 16;
    window.scrollTo({ top: window.scrollY + l.getBoundingClientRect().top - abstand, behavior: "smooth" });
    p.focus({ preventScroll: true });
    l.classList.add("sk-blink");
    setTimeout(function () { l.classList.remove("sk-blink"); }, 1600);
  });

  function offeneListe() {
    var s = rechne();
    var zeilen = ["Startklar-Liste vom Prozesswurm", VORHABEN[s.u] + ", " + NAME[s.r.stufe] + ", Ampel: " +
      (s.farbe === "rot" ? "Rot" : s.farbe === "gruen" ? "Grün" : "Gelb") + " (" + Math.round(s.anteil * 100) + " von 100 Gewichtspunkten)"];
    if (s.r.stellen.length) zeilen.push("", "Vor dem Start fragen:", "- " + s.r.stellen.join("\n- "));
    zeilen.push("", "Offene Punkte (Wer? Bis wann?):");
    ["Muss", "Sollte", "Kann"].forEach(function (stufe) {
      var block = [];
      bereiche.forEach(function (d) {
        alle("input[type=checkbox]", d).forEach(function (p) {
          if (p.checked || !gilt(p, s.r, s.u)) return;
          if ((istMuss(p, s.r) ? "Muss" : p.getAttribute("data-prio")) === stufe)
            block.push("[ ] [" + d.getAttribute("data-bereich") + "] " + punktText(p));
        });
      });
      if (block.length) zeilen.push("", stufe + ":", block.join("\n"));
    });
    zeilen.push("", "Stand zum Weitermachen: " + standLink());
    return zeilen.join("\n");
  }

  /* Stand als Link: Umfang, Risiko-Antworten und Haken als Bitfolge in Hex */
  function bitsHex(liste) {
    var bits = liste.map(function (x) { return x.checked ? "1" : "0"; }).join("");
    while (bits.length % 4) bits += "0";
    var out = "";
    for (var i = 0; i < bits.length; i += 4) out += parseInt(bits.substr(i, 4), 2).toString(16);
    return out;
  }
  function hexBits(hex, liste) {
    var bits = "";
    for (var i = 0; i < hex.length; i++) bits += ("000" + parseInt(hex.charAt(i), 16).toString(2)).slice(-4);
    liste.forEach(function (x, j) { x.checked = bits.charAt(j) === "1"; });
  }
  function standLink() {
    return location.origin + location.pathname + "#stand=" + umfang() + "-" + bitsHex(fragen) + "-" + bitsHex(punkte);
  }
  function standLaden() {
    var m = /^#stand=([123])-([0-9a-f]{0,8})-([0-9a-f]{0,64})$/.exec(location.hash);
    if (!m) return false;
    radios.forEach(function (x) { x.checked = x.value === m[1]; });
    hexBits(m[2], fragen);
    hexBits(m[3], punkte);
    return true;
  }

  function melde(btn, t) {
    var alt = btn.getAttribute("data-alt") || btn.textContent;
    btn.setAttribute("data-alt", alt);
    btn.textContent = t;
    setTimeout(function () { btn.textContent = alt; }, 2200);
  }
  function kopiere(btn, t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { melde(btn, "Kopiert"); }, function () { melde(btn, "Kopieren ging nicht"); });
    } else { melde(btn, "Kopieren ging nicht"); }
  }
  function zaehle(pfad, titel) {
    if (window.goatcounter && goatcounter.count) { try { goatcounter.count({ path: pfad, title: titel, event: true }); } catch (e) {} }
  }

  liste.addEventListener("change", rechne);
  if (risikoBox) risikoBox.addEventListener("change", rechne);
  if (umfangBox) umfangBox.addEventListener("change", rechne);

  var kopieren = $("[data-sk-kopieren]");
  if (kopieren) kopieren.addEventListener("click", function () {
    kopiere(kopieren, offeneListe());
    zaehle("startklar/kopiert", "Startklar: offene Punkte kopiert");
  });
  var link = $("[data-sk-link]");
  if (link) link.addEventListener("click", function () {
    kopiere(link, standLink());
    zaehle("startklar/link", "Startklar: Stand als Link");
  });
  var offen = $("[data-sk-offen]");
  if (offen) offen.addEventListener("click", function () {
    nurOffen = !nurOffen;
    offen.setAttribute("aria-pressed", nurOffen ? "true" : "false");
    offen.textContent = nurOffen ? "Alles zeigen" : "Nur Offenes zeigen";
    rechne();
  });

  function alleAuf(auf) { bereiche.forEach(function (d) { d.open = auf; }); }
  var aufklappen = $("[data-sk-aufklappen]");
  if (aufklappen) aufklappen.addEventListener("click", function () {
    var auf = aufklappen.getAttribute("data-offen") !== "1";
    alleAuf(auf);
    aufklappen.setAttribute("data-offen", auf ? "1" : "0");
    aufklappen.textContent = auf ? "Alle zuklappen" : "Alle aufklappen";
  });
  alle("[data-sk-drucken]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      alleAuf(true);
      zaehle("startklar/drucken", "Startklar: Liste gedruckt");
      window.print();
    });
  });
  window.addEventListener("beforeprint", function () { alleAuf(true); });
  var leeren = $("[data-sk-leeren]");
  if (leeren) leeren.addEventListener("click", function () {
    if (!window.confirm("Alle Haken und Antworten löschen?")) return;
    punkte.concat(fragen).forEach(function (p) { p.checked = false; });
    rechne();
    melde(leeren, "Gelöscht");
  });

  var geladen = standLaden();
  rechne();
  if (geladen) {
    alleAuf(true);
    var ziel = $("#liste");
    if (ziel) setTimeout(function () { ziel.scrollIntoView(); }, 50);
  }
})();
