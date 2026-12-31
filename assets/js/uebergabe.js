/* Übergabe-Helfer (uebergabe-helfer/, seit 31.12.2026)
   Liste eintippen, pro Aufgabe vier Fragen, Ergebnis zum Kopieren.
   Speichert nichts und schickt nichts. Eingaben kommen nur über textContent und value auf die Seite.
   Gezählt werden nur Schritte (gestartet, fertig, kopiert), nie Inhalte. */
(function () {
  "use strict";
  var doc = document;
  var app = doc.querySelector("[data-uh]");
  if (!app) return;
  var $ = function (s) { return app.querySelector(s); };
  var alle = function (s) { return Array.prototype.slice.call(app.querySelectorAll(s)); };
  var MAX = 20;
  var liste = [], nr = 0, schritt = "liste", beispiel = false, gesichert = true, gezaehlt = {};
  var feld = {
    liste: $("#uh-liste"), stand: $("#uh-stand"), wer: $("#uh-wer"), fragen: $("#uh-fragen"), faellig: $("#uh-faellig"),
    zurueck: $("#uh-zurueck"), kontakt: $("#uh-kontakt"), falls: $("#uh-falls")
  };
  var radios = alle("input[name=uh-darf]");
  app.hidden = false;

  function zaehle(name, titel) {
    if (beispiel || gezaehlt[name]) return;
    gezaehlt[name] = true;
    if (window.goatcounter && window.goatcounter.count) {
      try { window.goatcounter.count({ path: "uebergabe-helfer/" + name, title: "Übergabe-Helfer: " + titel, event: true }); } catch (e) { /* egal */ }
    }
  }
  function el(tag, klasse, text) {
    var x = doc.createElement(tag);
    if (klasse) x.className = klasse;
    if (text !== undefined) x.textContent = text;
    return x;
  }
  function sauber(t) { return String(t || "").replace(/[\t ]+/g, " ").trim(); }
  function einzeilig(t) { return sauber(String(t || "").replace(/\s*\n+\s*/g, " / ")); }
  function datum(iso, mitTag) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    var kurz = Number(m[3]) + "." + Number(m[2]) + "." + m[1];
    return mitTag ? ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"][d.getDay()] + ", " + kurz : kurz;
  }

  function zeige(name, ohneSprung) {
    schritt = name;
    alle("[data-schritt]").forEach(function (s) { s.hidden = s.getAttribute("data-schritt") !== name; });
    var unten = doc.querySelector("[data-uh-unten]");
    if (unten) unten.hidden = name === "aufgabe" || name === "schluss";
    var anteil = name === "liste" ? 0 : name === "aufgabe" ? (nr + 1) / (liste.length + 2) : name === "schluss" ? (liste.length + 1) / (liste.length + 2) : 1;
    $("[data-uh-balken]").style.width = Math.round(anteil * 100) + "%";
    if (ohneSprung) return;
    var oben = doc.querySelector(".site-header");
    window.scrollTo({ top: Math.max(0, window.scrollY + app.getBoundingClientRect().top - (oben ? oben.offsetHeight : 0) - 12), behavior: "auto" });
    var h = $('[data-schritt="' + name + '"] h2');
    if (h) h.focus({ preventScroll: true });
  }

  /* Schritt 1: Liste */
  function leseListe() {
    var alt = {};
    liste.forEach(function (a) { alt[a.titel] = a; });
    var neu = feld.liste.value.split("\n").map(function (z) { return sauber(z.replace(/^\s*(?:[-*•–—]|\d{1,2}[.)])\s+/, "")).slice(0, 160); })
      .filter(Boolean);
    return neu.map(function (t) { return alt[t] || { titel: t, stand: "", wer: "", darf: "", fragen: "", faellig: "" }; });
  }
  $('[data-schritt="liste"]').addEventListener("submit", function (ev) {
    ev.preventDefault();
    var neu = leseListe(), fehler = $("[data-uh-fehler]");
    fehler.textContent = "";
    if (!neu.length) { fehler.textContent = "Schreib mindestens eine Sache auf."; feld.liste.focus(); return; }
    if (neu.length > MAX) { fehler.textContent = "Das sind " + neu.length + " Sachen. Mehr als " + MAX + " liest niemand. Fass ein paar zusammen."; feld.liste.focus(); return; }
    liste = neu; nr = 0; gesichert = false;
    zaehle("gestartet", "gestartet");
    fuelle(); zeige("aufgabe");
  });

  /* Schritt 2: eine Aufgabe nach der anderen */
  function fuelle() {
    var a = liste[nr];
    $("[data-uh-zaehler]").textContent = "Aufgabe " + (nr + 1) + " von " + liste.length;
    $("[data-uh-titel]").textContent = a.titel;
    feld.stand.value = a.stand; feld.wer.value = a.wer; feld.fragen.value = a.fragen; feld.faellig.value = a.faellig;
    radios.forEach(function (r) { r.checked = r.value === a.darf; });
    fragenFeld();
    $("[data-uh-weiter]").textContent = nr + 1 < liste.length ? "Nächste Aufgabe" : "Weiter";
    /* schon genannte Namen zum Antippen */
    var box = $("[data-uh-namen]"), namen = [];
    box.textContent = "";
    liste.forEach(function (x) { if (x.wer && namen.indexOf(x.wer) < 0) namen.push(x.wer); });
    namen.slice(0, 5).forEach(function (n) {
      var b = el("button", "uh-name", n);
      b.type = "button";
      b.setAttribute("aria-label", n + " übernimmt");
      b.addEventListener("click", function () { feld.wer.value = n; });
      box.appendChild(b);
    });
  }
  function darf() { var r = radios.filter(function (x) { return x.checked; })[0]; return r ? r.value : ""; }
  function fragenFeld() { $("[data-uh-fragen]").hidden = darf() !== "fragen"; }
  radios.forEach(function (r) { r.addEventListener("change", fragenFeld); });
  function merke() {
    var a = liste[nr];
    gesichert = false;
    a.stand = sauber(feld.stand.value); a.wer = sauber(feld.wer.value); a.darf = darf();
    a.fragen = a.darf === "fragen" ? sauber(feld.fragen.value) : ""; a.faellig = feld.faellig.value;
  }
  $('[data-schritt="aufgabe"]').addEventListener("submit", function (ev) {
    ev.preventDefault();
    merke();
    if (nr + 1 < liste.length) { nr++; fuelle(); zeige("aufgabe"); } else zeige("schluss");
  });
  $('[data-schritt="schluss"]').addEventListener("submit", function (ev) {
    ev.preventDefault();
    ergebnis(); zeige("fertig");
    zaehle("fertig", "Übergabe fertig");
  });
  alle("[data-uh-zurueck]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (schritt === "fertig") { zeige("schluss"); return; }
      if (schritt === "schluss") { nr = liste.length - 1; fuelle(); zeige("aufgabe"); return; }
      merke();
      if (nr > 0) { nr--; fuelle(); zeige("aufgabe"); } else zeige("liste");
    });
  });

  /* Ergebnis */
  function werText(a) { return a.wer || (a.darf === "liegen" ? "niemand" : "noch offen"); }
  function darfText(a) {
    if (a.darf === "ja") return "Ja";
    if (a.darf === "fragen") return "Erst fragen" + (a.fragen ? ": " + a.fragen : ", wen ist noch offen");
    if (a.darf === "liegen") return "Bleibt liegen, bis ich zurück bin";
    return "noch offen";
  }
  function sortiert() {
    return liste.map(function (a, i) { return { a: a, i: i }; }).sort(function (x, y) {
      if (x.a.faellig !== y.a.faellig) { if (!x.a.faellig) return 1; if (!y.a.faellig) return -1; return x.a.faellig < y.a.faellig ? -1 : 1; }
      return x.i - y.i;
    });
  }
  function luecken() {
    var out = [];
    liste.forEach(function (a, i) {
      var f = [];
      if (!a.wer && a.darf !== "liegen") f.push("wer übernimmt");
      if (!a.stand) f.push("wo alles liegt");
      if (!a.darf) f.push("wer entscheidet");
      if (a.darf === "fragen" && !a.fragen) f.push("wen man fragt");
      if (f.length) out.push({ i: i, text: a.titel + ": " + f.join(", ") });
    });
    return out;
  }
  function zeile(dl, name, wert, offen) {
    var d = el("div"); d.appendChild(el("dt", "", name)); d.appendChild(el("dd", offen ? "uh-offen" : "", wert)); dl.appendChild(d);
  }
  function ergebnis() {
    var box = $("[data-uh-ergebnis]"), l = $("[data-uh-luecken]"), lk = luecken();
    box.textContent = ""; l.textContent = "";
    $("[data-uh-meldung]").textContent = "";
    $("[data-uh-fertig-titel]").textContent = lk.length ? "Fast fertig: " + lk.length + (lk.length === 1 ? " Aufgabe hat Lücken" : " Aufgaben haben Lücken") : "Deine Übergabe steht";
    l.hidden = !lk.length;
    if (lk.length) {
      l.appendChild(el("p", "", "Jede Lücke, die du jetzt schließt, ist ein Anruf weniger. Antippen und ergänzen:"));
      var ul = el("ul");
      lk.forEach(function (x) {
        var li = el("li"), b = el("button", "uh-link", x.text);
        b.type = "button";
        b.addEventListener("click", function () { nr = x.i; fuelle(); zeige("aufgabe"); });
        li.appendChild(b); ul.appendChild(li);
      });
      l.appendChild(ul);
    }
    sortiert().forEach(function (x) {
      var a = x.a, k = el("div", "uh-karte");
      k.appendChild(el("h3", "", a.titel));
      var dl = el("dl");
      if (a.faellig) zeile(dl, "Fällig", datum(a.faellig, true));
      zeile(dl, "Stand", a.stand || "noch offen", !a.stand);
      zeile(dl, "Übernimmt", werText(a), !a.wer && a.darf !== "liegen");
      zeile(dl, "Darf entscheiden", darfText(a), !a.darf || (a.darf === "fragen" && !a.fragen));
      k.appendChild(dl); box.appendChild(k);
    });
    if (sauber(feld.falls.value)) {
      var f = el("div", "uh-karte uh-falls");
      f.appendChild(el("h3", "", "Falls etwas schiefgeht")); f.appendChild(el("p", "", sauber(feld.falls.value))); box.appendChild(f);
    }
    $("[data-uh-notiz]").textContent = notiz();
  }
  function notiz() {
    var d = datum(feld.zurueck.value, true), k = einzeilig(feld.kontakt.value);
    return "Guten Tag,\n\n" + (d ? "ich bin im Urlaub und ab " + d + " wieder da." : "ich bin gerade im Urlaub.") +
      (k ? " In dringenden Fällen hilft Ihnen gern weiter: " + k + "." : " Ich melde mich, sobald ich zurück bin.") + "\n\nViele Grüße";
  }
  function kopfzeile() {
    var d = datum(feld.zurueck.value, true);
    return "Übergabe" + (d ? ", ich bin ab " + d + " wieder da" : "");
  }
  function alsText() {
    var z = [kopfzeile(), ""];
    sortiert().forEach(function (x, i) {
      var a = x.a;
      z.push((i + 1) + ". " + a.titel);
      if (a.faellig) z.push("   Fällig: " + datum(a.faellig, true));
      z.push("   Stand: " + (einzeilig(a.stand) || "noch offen"), "   Übernimmt: " + werText(a), "   Darf entscheiden: " + darfText(a), "");
    });
    if (sauber(feld.falls.value)) z.push("Falls etwas schiefgeht:", sauber(feld.falls.value), "");
    if (sauber(feld.kontakt.value)) z.push("Ansprechperson solange: " + einzeilig(feld.kontakt.value), "");
    z.push("Erstellt mit dem Übergabe-Helfer: www.prozesswurm.de/uebergabe-helfer/");
    return z.join("\n");
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }).replace(/\n/g, "<br>"); }
  function alsTabelle() {
    var zellen = function (tag, werte) { return "<tr>" + werte.map(function (w) { return "<" + tag + ">" + esc(w) + "</" + tag + ">"; }).join("") + "</tr>"; };
    var h = "<p><b>" + esc(kopfzeile()) + "</b></p><table border=\"1\">" + zellen("th", ["Aufgabe", "Fällig", "Stand und wo alles liegt", "Wer übernimmt", "Darf selbst entscheiden"]);
    sortiert().forEach(function (x) { var a = x.a; h += zellen("td", [a.titel, datum(a.faellig) || "", a.stand || "noch offen", werText(a), darfText(a)]); });
    h += "</table>";
    if (sauber(feld.falls.value)) h += "<p><b>Falls etwas schiefgeht:</b> " + esc(sauber(feld.falls.value)) + "</p>";
    if (sauber(feld.kontakt.value)) h += "<p><b>Ansprechperson solange:</b> " + esc(einzeilig(feld.kontakt.value)) + "</p>";
    return h + "<p>Erstellt mit dem Übergabe-Helfer: www.prozesswurm.de/uebergabe-helfer/</p>";
  }

  function melde(t) { $("[data-uh-meldung]").textContent = t; }
  function knopf(btn, t) {
    var alt = btn.getAttribute("data-alt") || btn.textContent;
    btn.setAttribute("data-alt", alt); btn.textContent = t;
    setTimeout(function () { btn.textContent = alt; }, 2200);
  }
  /* Rückfrage im Knopf selbst: erst beim zweiten Tippen passiert es */
  function sicher(btn, frage) {
    if (btn.getAttribute("data-frage")) { btn.removeAttribute("data-frage"); btn.textContent = btn.getAttribute("data-alt"); return true; }
    btn.setAttribute("data-alt", btn.textContent); btn.setAttribute("data-frage", "1"); btn.textContent = frage;
    setTimeout(function () { if (btn.getAttribute("data-frage")) { btn.removeAttribute("data-frage"); btn.textContent = btn.getAttribute("data-alt"); } }, 4000);
    return false;
  }
  function kopiere(text, htmlText) {
    var c = navigator.clipboard;
    if (!c) return Promise.reject(new Error("keine Zwischenablage"));
    var nurText = function () { return c.writeText(text); };
    if (htmlText && window.ClipboardItem && c.write) {
      try {
        return c.write([new window.ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }), "text/html": new Blob([htmlText], { type: "text/html" }) })]).catch(nurText);
      } catch (e) { return nurText(); }
    }
    return nurText();
  }
  $("[data-uh-kopieren]").addEventListener("click", function () {
    var btn = this;
    kopiere(alsText(), alsTabelle()).then(function () {
      knopf(btn, "Kopiert"); gesichert = true;
      melde("Jetzt in Teams, eine E-Mail oder ein Dokument einfügen.");
      zaehle("kopiert", "Übergabe kopiert");
    }, function () { melde("Kopieren ging nicht. Markier den Text oben und kopier ihn von Hand."); });
  });
  $("[data-uh-notiz-kopieren]").addEventListener("click", function () {
    var btn = this;
    kopiere(notiz()).then(function () { knopf(btn, "Kopiert"); zaehle("notiz", "Notiz kopiert"); }, function () { knopf(btn, "Ging leider nicht"); });
  });
  $("[data-uh-mail]").addEventListener("click", function () {
    var betreff = "mailto:?subject=" + encodeURIComponent("Übergabe für meinen Urlaub") + "&body=";
    var text = encodeURIComponent(alsText().replace(/\n/g, "\r\n"));
    zaehle("mail", "als E-Mail geöffnet");
    if (text.length < 1800) { gesichert = true; location.href = betreff + text; return; }
    /* Zu lang für einen E-Mail-Link: Text in die Zwischenablage, E-Mail leer öffnen */
    kopiere(alsText(), alsTabelle()).then(function () {
      gesichert = true;
      melde("Die Übergabe ist lang und liegt deshalb in der Zwischenablage. Füg sie in die E-Mail ein.");
      location.href = betreff + encodeURIComponent("Hallo,\r\n\r\nhier ist meine Übergabe:\r\n\r\n");
    }, function () { melde("Das ging nicht. Tipp auf „Übergabe kopieren“ und füg den Text in eine E-Mail ein."); });
  });
  $("[data-uh-newsletter]").addEventListener("click", function (ev) { if (ev.target.closest("a")) zaehle("montags-wurm", "zur Anmeldung Montags-Wurm"); });

  function leeren() {
    liste = []; nr = 0; beispiel = false; gesichert = true;
    Object.keys(feld).forEach(function (k) { feld[k].value = ""; });
    radios.forEach(function (r) { r.checked = false; });
    $("[data-uh-fehler]").textContent = "";
  }
  $("[data-uh-neu]").addEventListener("click", function () {
    if (!beispiel && !gesichert && !sicher(this, "Alles löschen? Nochmal tippen")) return;
    leeren(); gezaehlt = {}; zeige("liste");
  });

  function inTagen(n) {
    var d = new Date(); d.setDate(d.getDate() + n);
    while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  $("[data-uh-beispiel]").addEventListener("click", function () {
    if (sauber(feld.liste.value) && !sicher(this, "Ersetzt deine Liste. Nochmal tippen")) return;
    leeren(); beispiel = true;
    liste = [
      { titel: "Angebot für den Neukunden", stand: "Verschickt, wartet auf Antwort. Ordner „Angebote“.", wer: "Frau Yilmaz", darf: "fragen", fragen: "Teamleitung, wenn er einen Rabatt will", faellig: inTagen(5) },
      { titel: "Dienstplan", stand: "Entwurf liegt im Teamordner.", wer: "Herr Brandt", darf: "ja", fragen: "", faellig: inTagen(3) },
      { titel: "Neue Büromöbel aussuchen", stand: "Kataloge auf meinem Schreibtisch.", wer: "", darf: "liegen", fragen: "", faellig: "" }
    ];
    feld.liste.value = liste.map(function (a) { return a.titel; }).join("\n");
    feld.zurueck.value = inTagen(14); feld.kontakt.value = "Frau Yilmaz, Telefon 0123 456"; feld.falls.value = "Wenn die Lieferung zu früh kommt: im Lager abstellen lassen.";
    ergebnis();
    $("[data-uh-fertig-titel]").textContent = "Beispiel: So sieht es am Ende aus";
    zeige("fertig");
  });

  window.addEventListener("beforeunload", function (ev) {
    if (gesichert || beispiel) return;
    ev.preventDefault(); ev.returnValue = "";
  });
  zeige("liste", true);
})();
