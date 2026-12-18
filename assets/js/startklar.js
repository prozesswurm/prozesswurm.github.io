/* Startklar-Liste (wurmloch/startklar/, Fassung 18.12.2026)
   Schritt 1 Vorhaben (klein, Umbau, neu), Schritt 2 Auswirkung, Schritt 3 Liste in sechs Phasen,
   Schritt 4 Ergebnis mit Ampel (Muss 3, Sollte 2, Kann 1). Speichert nichts, schickt nichts.
   Den Stand gibt es nur als Link zum Kopieren (#stand=…); der Teil nach # geht nie an einen Server. */
(function () {
  "use strict";
  var doc = document;
  var liste = doc.querySelector("[data-startklar]");
  if (!liste) return;
  var $ = function (s) { return doc.querySelector(s); };
  var alle = function (s, w) { return Array.prototype.slice.call((w || doc).querySelectorAll(s)); };
  var risikoBox = $("[data-sk-risiko]");
  var umfangBox = $("[data-sk-umfang]");
  var punkte = alle("input[type=checkbox]", liste);
  var fragen = risikoBox ? alle("[data-risiko]", risikoBox) : [];
  var radios = umfangBox ? alle("input[type=radio]", umfangBox) : [];
  var phasen = alle(".sk-bereich", liste);
  var GRENZE = { klein: 0.6, mittel: 0.8, hoch: 0.9 };
  var NAME = { klein: "Kleines Risiko", mittel: "Mittleres Risiko", hoch: "Hohes Risiko" };
  var VORHABEN = { 1: "Kleine Änderung", 2: "Ablauf umbauen", 3: "Ganz neuer Ablauf" };

  alle("[data-sk-risiko-ergebnis], [data-sk-ergebnis], [data-sk-leiste]").forEach(function (el) { el.hidden = false; });

  var kopf = $(".site-header"), leiste = $("[data-sk-leiste]");
  function oben() { if (leiste && kopf) leiste.style.top = (kopf.offsetHeight + 6) + "px"; }
  oben();
  window.addEventListener("resize", oben);
  /* Die schmale Leiste verschwindet, sobald das Ergebnis selbst zu sehen ist */
  var ergebnisBox = $("[data-sk-ergebnis]");
  if (leiste && ergebnisBox && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { leiste.classList.toggle("sk-weg", e[0].isIntersecting); }).observe(ergebnisBox);
  }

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
    return { stufe: ja === 0 ? "klein" : (schwer || ja >= 3 ? "hoch" : "mittel"), stellen: stellen };
  }

  function li(p) { return p.closest("li"); }
  function gilt(p, r, u) {
    var l = li(p);
    if (u >= Number(l.getAttribute("data-umfang"))) return true;
    if (r.stufe !== "klein" && l.hasAttribute("data-risikobereich")) return true;
    return r.stufe === "hoch" && p.hasAttribute("data-hoch");
  }
  function istMuss(p, r) { return p.getAttribute("data-prio") === "Muss" || (r.stufe === "hoch" && p.hasAttribute("data-hoch")); }
  function gewicht(p, r) { return istMuss(p, r) ? 3 : Number(p.getAttribute("data-gewicht")) || 1; }
  function titel(p) { return (p.parentNode.querySelector(".sk-text b").textContent || "").trim(); }
  function phase(p) { return p.closest(".sk-bereich").getAttribute("data-bereich"); }
  function anzahlFuer(u, r) { return punkte.filter(function (p) { return gilt(p, r, u); }).length; }

  function block(titelText, eintraege) {
    var box = doc.createElement("div");
    box.className = "sk-ergebnis-block";
    var h = doc.createElement("p");
    h.className = "sk-ergebnis-titel";
    h.textContent = titelText;
    box.appendChild(h);
    var ul = doc.createElement("ul");
    eintraege.forEach(function (t) {
      var x = doc.createElement("li");
      if (typeof t === "string") x.textContent = t; else x.appendChild(t);
      ul.appendChild(x);
    });
    box.appendChild(ul);
    return box;
  }

  function rechne() {
    var r = risiko(), u = umfang();
    alle("[data-umfang-zahl]").forEach(function (el) {
      el.textContent = anzahlFuer(Number(el.getAttribute("data-umfang-zahl")), r) + " Punkte";
    });
    var summe = 0, erreicht = 0, mussOffen = [], anzahl = 0, erledigt = 0;
    punkte.forEach(function (p) {
      var l = li(p), muss = istMuss(p, r), an = gilt(p, r, u);
      if (p.hasAttribute("data-hoch")) {
        l.querySelector("[data-prio-anzeige]").textContent = muss ? "Muss" : p.getAttribute("data-prio");
        l.classList.toggle("sk-jetzt-muss", muss);
      }
      l.hidden = !an;
      if (!an) return;
      var g = gewicht(p, r);
      summe += g; anzahl++;
      if (p.checked) { erreicht += g; erledigt++; } else if (muss) { mussOffen.push(p); }
    });
    alle("[data-gruppe]", liste).forEach(function (g) { g.hidden = !alle("li:not([hidden])", g).length; });
    phasen.forEach(function (d) { d.hidden = !alle("li:not([hidden])", d).length; });
    phasen.forEach(function (d) {
      var ps = alle("input[type=checkbox]", d).filter(function (p) { return gilt(p, r, u); });
      var fertig = ps.filter(function (p) { return p.checked; }).length;
      var offenMuss = ps.some(function (p) { return !p.checked && istMuss(p, r); });
      var klasse = fertig === ps.length ? "sk-z-gruen" : offenMuss ? "sk-z-rot" : "sk-z-gelb";
      var z = d.querySelector("[data-zaehler]");
      z.textContent = fertig + "/" + ps.length;
      z.className = "sk-zaehler " + klasse;
      var kachel = $('[data-kreis="' + d.id.replace("phase-", "") + '"]');
      if (kachel) {
        kachel.className = klasse;
        kachel.querySelector("[data-kreis-stand]").textContent = fertig + "/" + ps.length;
      }
    });

    /* Ergebnis von Schritt 2 */
    var erg = $("[data-sk-risiko-ergebnis]");
    if (erg) {
      erg.textContent = "";
      erg.className = "sk-risiko-ergebnis sk-risiko-" + r.stufe;
      var p = doc.createElement("p");
      var b = doc.createElement("b");
      b.textContent = NAME[r.stufe];
      p.appendChild(b);
      p.appendChild(doc.createTextNode(r.stufe === "klein" ? ". Freigeben kann die verantwortliche Person."
        : ". Vor dem Start fragen: " + (r.stellen.length ? r.stellen.join(", ") : "Geschäftsführung") + "."));
      erg.appendChild(p);
    }

    /* Schritt 4: Ergebnis */
    var anteil = summe ? erreicht / summe : 0;
    var farbe = mussOffen.length ? "rot" : (anteil >= GRENZE[r.stufe] ? "gruen" : "gelb");
    var satz = farbe === "rot" ? "Noch nicht starten" : farbe === "gruen" ? "Startklar" : "Starten geht, mit Plan für den Rest";
    var punktKlasse = "punkt " + (farbe === "rot" ? "punkt-rot" : farbe === "gruen" ? "punkt-gruen" : "sk-punkt-gelb");
    var ampel = $("[data-sk-ampel]");
    ampel.textContent = "";
    var pk = doc.createElement("span"); pk.className = punktKlasse;
    var bb = doc.createElement("b"); bb.textContent = satz;
    ampel.appendChild(pk); ampel.appendChild(bb);
    $("[data-sk-ergebnis]").className = "sk-ergebnis sk-stand-" + farbe;
    $("[data-sk-balken]").style.width = Math.round(anteil * 100) + "%";
    $("[data-sk-zahlen]").textContent = VORHABEN[u] + " · " + NAME[r.stufe] + " · " + erledigt + " von " + anzahl + " erledigt · " +
      (mussOffen.length ? mussOffen.length + " Muss offen" : "alle Muss erledigt");
    var fl = $("[data-sk-fragen-liste]");
    fl.textContent = "";
    if (r.stellen.length) fl.appendChild(block("Vor dem Start fragen", r.stellen));
    var top = $("[data-sk-top]");
    top.textContent = "";
    if (mussOffen.length) {
      var links = mussOffen.slice(0, 3).map(function (q) {
        var a = doc.createElement("a");
        a.href = "#" + q.closest(".sk-bereich").id;
        a.textContent = phase(q) + ": " + titel(q);
        a.addEventListener("click", function (ev) { ev.preventDefault(); zeige(q); });
        return a;
      });
      top.appendChild(block(mussOffen.length > 3 ? "Als Nächstes (3 von " + mussOffen.length + " offenen Muss-Punkten)" : "Als Nächstes", links));
    }
    if (leiste) {
      leiste.querySelector("[data-leiste-punkt]").className = punktKlasse;
      leiste.querySelector("[data-leiste-text]").textContent = satz + " · " + erledigt + "/" + anzahl +
        (mussOffen.length ? " · " + mussOffen.length + " Muss offen" : "");
    }
    return { r: r, u: u, farbe: farbe };
  }

  function zeige(p) {
    p.closest("details").open = true;
    var l = li(p);
    var abstand = (leiste ? leiste.getBoundingClientRect().bottom : 80) + 12;
    window.scrollTo({ top: window.scrollY + l.getBoundingClientRect().top - abstand, behavior: "smooth" });
    p.focus({ preventScroll: true });
    l.classList.add("sk-blink");
    setTimeout(function () { l.classList.remove("sk-blink"); }, 1600);
  }

  /* Der KI-Kasten erscheint erst, wenn jemand die Abkürzung wählt */
  var kiBox = $("#ki");
  if (kiBox && location.hash !== "#ki") kiBox.hidden = true;
  if (kiBox && location.hash === "#ki") kiBox.open = true;
  alle("[data-sk-ki]").forEach(function (a) {
    a.addEventListener("click", function () { if (kiBox) { kiBox.hidden = false; kiBox.open = true; } });
  });

  /* Immer nur eine Phase offen (für Browser ohne <details name>) */
  var druckModus = false;
  phasen.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open && !druckModus) phasen.forEach(function (x) { if (x !== d) x.open = false; });
    });
  });
  /* „Weiter: …“ öffnet die nächste sichtbare Phase */
  alle("[data-weiter]", liste).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var i = phasen.indexOf(btn.closest(".sk-bereich")) + 1;
      while (i < phasen.length && phasen[i].hidden) i++;
      var ziel = phasen[i];
      if (!ziel) { var e = $("#ergebnis"); if (e) e.scrollIntoView({ behavior: "smooth" }); return; }
      ziel.open = true;
      var abstand = (leiste ? leiste.getBoundingClientRect().bottom : 80) + 8;
      setTimeout(function () { window.scrollTo({ top: window.scrollY + ziel.getBoundingClientRect().top - abstand, behavior: "smooth" }); }, 30);
    });
  });
  /* Beim Aufklappen einer Phase an deren Anfang springen */
  phasen.forEach(function (d) {
    d.querySelector("summary").addEventListener("click", function () {
      if (d.open) return;
      setTimeout(function () {
        var abstand = (leiste ? leiste.getBoundingClientRect().bottom : 80) + 8;
        var top = d.getBoundingClientRect().top;
        if (top < abstand) window.scrollTo({ top: window.scrollY + top - abstand });
      }, 20);
    });
  });

  /* Kreis-Kacheln öffnen die Phase */
  alle("[data-kreis]").forEach(function (a) {
    a.addEventListener("click", function () {
      var d = $("#phase-" + a.getAttribute("data-kreis"));
      if (d) d.open = true;
    });
  });

  function offeneListe() {
    var s = rechne();
    var zeilen = ["Startklar-Liste vom Prozesswurm", VORHABEN[s.u] + ", " + NAME[s.r.stufe] + ", Ampel: " +
      (s.farbe === "rot" ? "Rot" : s.farbe === "gruen" ? "Grün" : "Gelb")];
    if (s.r.stellen.length) zeilen.push("", "Vor dem Start fragen:", "- " + s.r.stellen.join("\n- "));
    zeilen.push("", "Offene Punkte (zuständig, fällig am):");
    ["Muss", "Sollte", "Kann"].forEach(function (stufe) {
      var b = punkte.filter(function (p) {
        return !p.checked && gilt(p, s.r, s.u) && (istMuss(p, s.r) ? "Muss" : p.getAttribute("data-prio")) === stufe;
      }).map(function (p) { return "[ ] " + phase(p) + ": " + titel(p); });
      if (b.length) zeilen.push("", stufe + ":", b.join("\n"));
    });
    zeilen.push("", "Stand zum Weitermachen: " + standLink());
    return zeilen.join("\n");
  }

  function bitsHex(l) {
    var bits = l.map(function (x) { return x.checked ? "1" : "0"; }).join("");
    while (bits.length % 4) bits += "0";
    var out = "";
    for (var i = 0; i < bits.length; i += 4) out += parseInt(bits.substr(i, 4), 2).toString(16);
    return out;
  }
  function hexBits(hex, l) {
    var bits = "";
    for (var i = 0; i < hex.length; i++) bits += ("000" + parseInt(hex.charAt(i), 16).toString(2)).slice(-4);
    l.forEach(function (x, j) { x.checked = bits.charAt(j) === "1"; });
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
  function zaehle(pfad, t) {
    if (window.goatcounter && goatcounter.count) { try { goatcounter.count({ path: pfad, title: t, event: true }); } catch (e) {} }
  }

  [liste, risikoBox, umfangBox].forEach(function (el) { if (el) el.addEventListener("change", rechne); });

  var kopieren = $("[data-sk-kopieren]");
  if (kopieren) kopieren.addEventListener("click", function () { kopiere(kopieren, offeneListe()); zaehle("startklar/kopiert", "Startklar: offene Punkte kopiert"); });
  var link = $("[data-sk-link]");
  if (link) link.addEventListener("click", function () { kopiere(link, standLink()); zaehle("startklar/link", "Startklar: Stand als Link"); });
  function alleAuf() { druckModus = true; phasen.forEach(function (d) { d.removeAttribute("name"); d.open = true; }); }
  var drucken = $("[data-sk-drucken]");
  if (drucken) drucken.addEventListener("click", function () { alleAuf(); zaehle("startklar/drucken", "Startklar: gedruckt"); window.print(); });
  window.addEventListener("beforeprint", alleAuf);
  var leeren = $("[data-sk-leeren]");
  if (leeren) leeren.addEventListener("click", function () {
    if (!window.confirm("Alle Haken und Antworten löschen?")) return;
    punkte.concat(fragen).forEach(function (p) { p.checked = false; });
    rechne();
    melde(leeren, "Gelöscht");
  });

  var geladen = standLaden();
  rechne();
  /* Die erste sichtbare Phase ist offen, damit man sofort abhaken kann */
  if (!phasen.some(function (d) { return d.open; })) {
    var erste = phasen.filter(function (d) { return !d.hidden; })[0];
    if (erste) erste.open = true;
  }
  if (geladen) setTimeout(function () { var z = $("#ergebnis"); if (z) z.scrollIntoView(); }, 60);
})();
