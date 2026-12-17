/* Startklar-Liste (wurmloch/startklar/, seit 17.12.2026)
   Risiko-Check, Gewichtung (Muss 3, Sollte 2, Kann 1) und Ampel. Speichert nichts, schickt nichts. */
(function () {
  "use strict";
  var doc = document;
  var liste = doc.querySelector("[data-startklar]");
  if (!liste) return;
  var stand = doc.querySelector("[data-sk-stand]");
  var risikoBox = doc.querySelector("[data-sk-risiko]");
  var ergebnis = doc.querySelector("[data-sk-risiko-ergebnis]");
  var punkte = Array.prototype.slice.call(liste.querySelectorAll("input[type=checkbox]"));
  var fragen = risikoBox ? Array.prototype.slice.call(risikoBox.querySelectorAll("[data-risiko]")) : [];
  var GRENZE = { klein: 0.6, mittel: 0.8, hoch: 0.9 };
  var NAME = { klein: "Kleines Risiko", mittel: "Mittleres Risiko", hoch: "Hohes Risiko" };

  if (stand) stand.hidden = false;
  var knoepfe = doc.querySelector("[data-sk-knoepfe]");
  if (knoepfe) knoepfe.hidden = false;
  /* Ampel klebt direkt unter der Kopfzeile */
  var kopf = doc.querySelector(".site-header");
  function oben() { if (stand && kopf) stand.style.top = (kopf.offsetHeight + 6) + "px"; }
  oben();
  window.addEventListener("resize", oben);
  if (ergebnis) ergebnis.hidden = false;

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
    var stufe = ja === 0 ? "klein" : (schwer || ja >= 3 ? "hoch" : "mittel");
    return { stufe: stufe, ja: ja, stellen: stellen };
  }

  function istMuss(p, r) {
    return p.getAttribute("data-prio") === "Muss" || (r.stufe === "hoch" && p.hasAttribute("data-hoch"));
  }

  function gewicht(p, r) {
    return istMuss(p, r) ? 3 : Number(p.getAttribute("data-gewicht")) || 1;
  }

  function text(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }

  function punktText(p) {
    var t = p.parentNode.querySelector(".sk-text");
    var kopie = t.cloneNode(true);
    Array.prototype.forEach.call(kopie.querySelectorAll("small"), function (s) { s.remove(); });
    return text(kopie);
  }

  function zeichneRisiko(r) {
    if (!ergebnis) return;
    ergebnis.textContent = "";
    var kopf = doc.createElement("p");
    kopf.className = "sk-risiko-stufe sk-risiko-" + r.stufe;
    var b = doc.createElement("b");
    b.textContent = NAME[r.stufe];
    kopf.appendChild(b);
    kopf.appendChild(doc.createTextNode(r.stufe === "klein"
      ? ": Die verantwortliche Person gibt frei. Weitere Stellen müsst ihr nicht fragen."
      : r.stufe === "mittel"
        ? ": Die Stellen unten vor dem Start fragen. Für Grün braucht ihr 80 von 100 Gewichtspunkten."
        : ": Die Stellen unten vor dem Start fragen. Einige Sollte-Punkte sind jetzt Muss, für Grün braucht ihr 90 von 100."));
    ergebnis.appendChild(kopf);
    if (r.stellen.length) {
      var ul = doc.createElement("ul");
      r.stellen.forEach(function (s) { var li = doc.createElement("li"); li.textContent = s; ul.appendChild(li); });
      ergebnis.appendChild(ul);
    }
  }

  function rechne() {
    var r = risiko();
    zeichneRisiko(r);
    var summe = 0, erreicht = 0, mussOffen = 0, anzahl = 0, erledigt = 0;
    punkte.forEach(function (p) {
      var muss = istMuss(p, r);
      var g = gewicht(p, r);
      var li = p.closest("li");
      var anzeige = li.querySelector("[data-prio-anzeige]");
      if (p.hasAttribute("data-hoch")) {
        anzeige.textContent = muss ? "Muss" : p.getAttribute("data-prio");
        li.classList.toggle("sk-jetzt-muss", muss);
      }
      summe += g; anzahl++;
      if (p.checked) { erreicht += g; erledigt++; } else if (muss) { mussOffen++; }
    });
    Array.prototype.forEach.call(liste.querySelectorAll(".sk-bereich"), function (d) {
      var ps = Array.prototype.slice.call(d.querySelectorAll("input[type=checkbox]"));
      var fertig = ps.filter(function (p) { return p.checked; }).length;
      var offenMuss = ps.some(function (p) { return !p.checked && istMuss(p, r); });
      var z = d.querySelector("[data-zaehler]");
      z.textContent = fertig + "/" + ps.length;
      z.className = "sk-zaehler " + (fertig === ps.length ? "sk-z-gruen" : offenMuss ? "sk-z-rot" : "sk-z-gelb");
    });
    var anteil = summe ? erreicht / summe : 0;
    var farbe = mussOffen ? "rot" : (anteil >= GRENZE[r.stufe] ? "gruen" : "gelb");
    var ampel = doc.querySelector("[data-sk-ampel]");
    ampel.textContent = "";
    var punkt = doc.createElement("span");
    punkt.className = "punkt " + (farbe === "rot" ? "punkt-rot" : farbe === "gruen" ? "punkt-gruen" : "sk-punkt-gelb");
    var b = doc.createElement("b");
    b.textContent = farbe === "rot" ? "Noch nicht starten" : farbe === "gruen" ? "Startklar" : "Starten geht, mit Plan für den Rest";
    ampel.appendChild(punkt); ampel.appendChild(b);
    var st = doc.createElement("small"); st.textContent = NAME[r.stufe]; ampel.appendChild(st);
    stand.className = "sk-stand no-print sk-stand-" + farbe;
    doc.querySelector("[data-sk-balken]").style.width = Math.round(anteil * 100) + "%";
    doc.querySelector("[data-sk-zahlen]").textContent = erledigt + " von " + anzahl + " erledigt · " +
      Math.round(anteil * 100) + " von 100 Gewichtspunkten · " +
      (mussOffen ? mussOffen + " Muss offen" : "alle Muss erledigt");
    return { r: r, farbe: farbe, anteil: anteil };
  }

  function offeneListe() {
    var s = rechne();
    var zeilen = ["Startklar-Liste vom Prozesswurm", NAME[s.r.stufe] + ", Ampel: " +
      (s.farbe === "rot" ? "Rot" : s.farbe === "gruen" ? "Grün" : "Gelb") + " (" + Math.round(s.anteil * 100) + " von 100 Gewichtspunkten)"];
    if (s.r.stellen.length) zeilen.push("", "Vor dem Start fragen:", "- " + s.r.stellen.join("\n- "));
    zeilen.push("", "Offene Punkte (Wer? Bis wann?):");
    var stufen = ["Muss", "Sollte", "Kann"];
    stufen.forEach(function (st) {
      var block = [];
      Array.prototype.forEach.call(liste.querySelectorAll(".sk-bereich"), function (d) {
        Array.prototype.forEach.call(d.querySelectorAll("input[type=checkbox]"), function (p) {
          if (p.checked) return;
          var prio = istMuss(p, s.r) ? "Muss" : p.getAttribute("data-prio");
          if (prio === st) block.push("[ ] " + d.getAttribute("data-bereich") + ": " + punktText(p));
        });
      });
      if (block.length) zeilen.push("", st + ":", block.join("\n"));
    });
    zeilen.push("", "https://www.prozesswurm.de/wurmloch/startklar/");
    return zeilen.join("\n");
  }

  function melde(btn, t) {
    var alt = btn.getAttribute("data-alt") || btn.textContent;
    btn.setAttribute("data-alt", alt);
    btn.textContent = t;
    setTimeout(function () { btn.textContent = alt; }, 2200);
  }

  function zaehle(pfad, titel) {
    if (window.goatcounter && goatcounter.count) { try { goatcounter.count({ path: pfad, title: titel, event: true }); } catch (e) {} }
  }

  liste.addEventListener("change", rechne);
  if (risikoBox) risikoBox.addEventListener("change", rechne);

  var kopieren = doc.querySelector("[data-sk-kopieren]");
  if (kopieren) kopieren.addEventListener("click", function () {
    var t = offeneListe();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { melde(kopieren, "Kopiert"); }, function () { melde(kopieren, "Kopieren ging nicht"); });
    } else { melde(kopieren, "Kopieren ging nicht"); }
    zaehle("startklar/kopiert", "Startklar: offene Punkte kopiert");
  });

  function alleAuf(auf) {
    Array.prototype.forEach.call(liste.querySelectorAll(".sk-bereich"), function (d) { d.open = auf; });
  }
  var aufklappen = doc.querySelector("[data-sk-aufklappen]");
  if (aufklappen) aufklappen.addEventListener("click", function () {
    var auf = aufklappen.getAttribute("data-offen") !== "1";
    alleAuf(auf);
    aufklappen.setAttribute("data-offen", auf ? "1" : "0");
    aufklappen.textContent = auf ? "Alle zuklappen" : "Alle aufklappen";
  });

  var drucken = doc.querySelector("[data-sk-drucken]");
  if (drucken) drucken.addEventListener("click", function () {
    alleAuf(true);
    zaehle("startklar/drucken", "Startklar: Liste gedruckt");
    window.print();
  });
  window.addEventListener("beforeprint", function () { alleAuf(true); });

  var leeren = doc.querySelector("[data-sk-leeren]");
  if (leeren) leeren.addEventListener("click", function () {
    punkte.concat(fragen).forEach(function (p) { p.checked = false; });
    rechne();
    melde(leeren, "Gelöscht");
  });

  rechne();
})();
