/* DNX Receiver-Fenster: minimieren nach unten links, Animation, Wackeln beim Verschieben.
   - Knopf "–" oben rechts am Receiver-Rahmen (#dnx-receiver-overlay)
   - minimiert: Fenster fliegt in die Kachel "Receiver" in der Reihe unten links (neben Jetzt starten)
   - Kachel oder der obere Knopf "Receiver" holt das Fenster zurueck (Animation)
   - Beim Verschieben neigt und federt sich das Fenster in Zugrichtung nach (Naeherung an Wobbly Windows) */
(function () {
  "use strict";
  if (window.__dnxRecFenster) return;
  window.__dnxRecFenster = true;

  var WRAP = "dnx-receiver-overlay";
  var KACHEL = "dnx-receiver-kachel";
  var KEY = "dnx.receiver.minimiert";
  var DAUER = 460;

  /* Titelzeile oben am Receiver: dunkel, mit dem Verschiebe-Symbol (drei Striche) in der Mitte.
     Die Leiste bleibt die Ziehflaeche; Farbe und Hoehe setzt kopfStil() laufend (der Styler setzt sie inline). */
  (function griffStil() {
    if (document.getElementById("dnx-rec-griff-css")) return;
    var st = document.createElement("style");
    st.id = "dnx-rec-griff-css";
    st.textContent = "#dnx-receiver-overlay-bar::before{content:\"\\2261\";position:absolute;left:50%;top:50%;transform:translate(-50%,-52%);font:16px/1 sans-serif;color:rgba(220,236,246,.85);pointer-events:none;}";
    document.head.appendChild(st);
  })();
  function kopfStil() {
    var bar = document.getElementById("dnx-receiver-overlay-bar");
    var body = document.getElementById("dnx-receiver-overlay-body");
    if (bar) {
      bar.style.setProperty("height", "18px", "important");
      bar.style.setProperty("line-height", "18px", "important");
      bar.style.setProperty("background-color", "#1b2a36", "important");
      bar.style.setProperty("background-image", "none", "important");
      bar.style.setProperty("opacity", "1", "important");
      bar.style.setProperty("cursor", "move", "important");
      bar.style.setProperty("border-radius", "14px 14px 0 0", "important");
    }
    if (body) {
      body.style.setProperty("padding-top", "0px", "important");
      body.style.setProperty("background-color", "#0e171e", "important");
      body.style.setProperty("background-image", "none", "important");
    }
  }

  var kachel = null, minBtn = null;
  var merkPos = null;   /* Position vor dem Minimieren; der Receiver kann sie waehrend der Animation ueberschreiben */
  var minimiert = false;
  var busy = false;
  var transition = 0, minTimer = null, minAnimation = null;

  /* Feder fuer Wackeln */
  var sk = 0, skV = 0, sky = 0, skyV = 0;
  var lastL = null, lastT = null, vx = 0, vy = 0;
  var laeuft = false;

  function holeWrap() { return document.getElementById(WRAP); }

  function baueKachel() {
    if (kachel && kachel.isConnected) return kachel;
    kachel = document.createElement("button");
    kachel.id = KACHEL;
    kachel.type = "button";
    kachel.textContent = "\uD83D\uDCFB Receiver";
    kachel.title = "Receiver wieder oeffnen";
    kachel.style.cssText = "position:fixed;display:none;z-index:1000700;height:32px;padding:0 12px;border-radius:8px;border:1px solid #1f6aa5;background:linear-gradient(90deg,#001018,#002c3d);color:#dff6ff;font:bold 12px sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 3px 0 rgba(0,0,0,.45);";
    kachel.addEventListener("click", function (e) { e.preventDefault(); wiederHerstellen(); });
    document.body.appendChild(kachel);
    return kachel;
  }

  function baueMinBtn(w) {
    if (minBtn && minBtn.isConnected && minBtn.parentNode === w) return;
    // Recreated wrappers must not retain a cloned native button without a listener.
    w.querySelectorAll('#dnx-receiver-minimize-button,button[title="Receiver minimieren (unten links)"]').forEach(function(b){ b.remove(); });
    minBtn = document.createElement("button");
    // Technical linkage must not depend on browser-translatable tooltip text.
    minBtn.id = "dnx-receiver-minimize-button";
    minBtn.type = "button";
    minBtn.textContent = "\u2013";
    minBtn.title = "Receiver minimieren (unten links)";
    minBtn.style.cssText = "position:absolute;top:1px;right:4px;z-index:2147483647;width:22px;height:16px;line-height:12px;padding:0;border:1px solid #1f6aa5;border-radius:4px;background:#002c3d;color:#dff6ff;font:bold 13px sans-serif;cursor:pointer;";
    minBtn.addEventListener("mousedown", function (e) { e.stopPropagation(); });
    minBtn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); minimieren(); });
    w.appendChild(minBtn);
  }

  // Receiver joins the same lower-left restore row as all other tools.
  // This only arranges our existing native tile; no receiver control changes.
  function kachelEinordnen() {
    if (minimiert && kachel && kachel.isConnected && window.DNXTaskRail) {
      window.DNXTaskRail.adopt("receiver", kachel);
    }
  }

  function kachelBereit() {
    if (!kachel) return false;
    var r = kachel.getBoundingClientRect();
    return r.width > 0 && kachel.style.getPropertyValue("left") !== "";
  }

  /* Geniefenster: das Fenster wird in der Mitte gestreckt und verschwommen, dann landet es in der Kachel */
  function fliegen(w, dx, dy, s, rueck) {
    if (!w.animate) return null;
    var ein = { transform: "translate(0px,0px) scale(1)", opacity: 1, filter: "blur(0px)" };
    var aus = { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")", opacity: 0.15, filter: "blur(4px)" };
    var mitte = {
      transform: "translate(" + (dx * 0.55) + "px," + (dy * 0.6) + "px) scale(" + (s * 1.5 + 0.2) + "," + (s * 1.1 + 0.2) + ") skewX(" + (dx > 0 ? -12 : 12) + "deg)",
      opacity: 0.7, filter: "blur(1.5px)"
    };
    var frames;
    if (rueck) {
      aus.offset = 0; mitte.offset = 0.55; ein.offset = 1;
      frames = [aus, mitte, ein];
    } else {
      ein.offset = 0; mitte.offset = 0.45; aus.offset = 1;
      frames = [ein, mitte, aus];
    }
    busy = true;
    return w.animate(frames, { duration: DAUER, easing: "ease-in-out", fill: "forwards" });
  }

  /* Zoom beim Anklicken: kurzes Aufpoppen um 2 % */
  function pulse(w) {
    if (busy || minimiert || !w.animate) return;
    busy = true;
    var a = w.animate([
      { transform: "scale(1)", offset: 0 },
      { transform: "scale(1.02)", offset: 0.4 },
      { transform: "scale(1)", offset: 1 }
    ], { duration: 180, easing: "ease-out" });
    a.onfinish = function () { busy = false; a.cancel(); };
  }
  document.addEventListener("click", function (e) {
    var w = holeWrap();
    if (!w || minimiert || !e.target) return;
    if (minBtn && minBtn.contains(e.target)) return;
    if (w.contains(e.target)) pulse(w);
  }, true);

  function minimieren() {
    var w = holeWrap();
    if (!w || minimiert) return;
    baueKachel();
    var ticket = ++transition;
    if (minTimer) { clearTimeout(minTimer); minTimer = null; }
    minimiert = true;
    try { localStorage.setItem(KEY, "1"); } catch (e) {}
    kachel.style.display = "";
    kachel.style.visibility = "hidden";
    kachelEinordnen();
    /* Ziel sofort: echte Kachel, falls schon platziert, sonst die erwartete Stelle unten links */
    var t = kachelBereit() ? kachel.getBoundingClientRect() : { left: 14, top: window.innerHeight - 46, width: 110, height: 32 };
    var r = w.getBoundingClientRect();
    var s = Math.max(0.05, Math.min(t.width / Math.max(1, r.width), t.height / Math.max(1, r.height)));
    var dx = (t.left + t.width / 2) - (r.left + r.width / 2);
    var dy = (t.top + t.height / 2) - (r.top + r.height / 2);
    var a = fliegen(w, dx, dy, s, false);
    w.style.removeProperty("transform");
    merkPos = { l: w.style.left, t: w.style.top };
    var done = false;
    var fertig = function () {
      if (done || !minimiert || ticket !== transition) return;
      done = true;
      if (minTimer) { clearTimeout(minTimer); minTimer = null; }
      var current = holeWrap();
      if (current) current.style.setProperty("display", "none", "important");
      baueKachel();
      kachel.style.visibility = "";
      kachelEinordnen();
      busy = false;
      minAnimation = null;
      if (a) a.cancel();
    };
    minAnimation = a;
    if (a) {
      a.onfinish = fertig;
      a.oncancel = fertig;
      minTimer = setTimeout(fertig, DAUER + 120);
    } else fertig();
  }

  function sofortMinimieren() {
    var w = holeWrap();
    if (!w) return;
    baueKachel();
    minimiert = true;
    busy = false;
    kachel.style.display = "";
    kachel.style.visibility = "";
    kachelEinordnen();
    w.style.setProperty("display", "none", "important");
  }

  function wiederHerstellen() {
    var w = holeWrap();
    if (!w || !minimiert) return;
    minimiert = false;
    ++transition; // An earlier minimize completion must never hide a restored window.
    if (minTimer) { clearTimeout(minTimer); minTimer = null; }
    if (minAnimation) { minAnimation.cancel(); minAnimation = null; }
    busy = false;
    try { localStorage.removeItem(KEY); localStorage.setItem("dnx.receiver.overlay.visible", "1"); } catch (e) {}
    var t = kachel ? kachel.getBoundingClientRect() : null;
    w.style.removeProperty("display");
    w.style.setProperty("visibility", "visible", "important");
    document.querySelectorAll('[data-toggle-panel="openwebrx-panel-receiver"]').forEach(function(b){
      b.classList.add("openwebrx-button-selected"); b.setAttribute("aria-pressed", "true");
    });
    var r = w.getBoundingClientRect();
    if (t && t.width > 0 && r.width > 0) {
      var s = Math.max(0.05, Math.min(t.width / r.width, t.height / r.height));
      var dx = (t.left + t.width / 2) - (r.left + r.width / 2);
      var dy = (t.top + t.height / 2) - (r.top + r.height / 2);
      var a = fliegen(w, dx, dy, s, true);
      var fix = function () {
        if (merkPos && merkPos.l) { w.style.left = merkPos.l; w.style.top = merkPos.t; }
      };
      if (a) a.onfinish = function () { busy = false; a.cancel(); fix(); };
      else { busy = false; fix(); }
      setTimeout(fix, 350);
    }
    if (kachel) kachel.style.display = "none";
    if (window.DNXTaskRail) window.DNXTaskRail.remove("receiver");
    window.DNXWindowStack?.raise(w);
  }

  /* Wackel-Feder: Geschwindigkeit des Fensters bestimmt die Neigung, die Feder schwingt nach */
  function schritt() {
    var w = holeWrap();
    if (!w) { laeuft = false; return; }
    var L = parseFloat(w.style.left), T = parseFloat(w.style.top);
    if (!isNaN(L) && !isNaN(T)) {
      if (lastL !== null) { vx = L - lastL; vy = T - lastT; }
      lastL = L; lastT = T;
    }
    var zieht = w.classList.contains("dragging") && !minimiert;
    var zielX = zieht ? Math.max(-10, Math.min(10, vx * 0.9)) : 0;
    var zielY = zieht ? Math.max(-6, Math.min(6, vy * 0.6)) : 0;

    skV += (zielX - sk) * 0.2 - skV * 0.18; sk += skV;
    skyV += (zielY - sky) * 0.2 - skyV * 0.18; sky += skyV;

    var ruhig = Math.abs(sk) < 0.02 && Math.abs(sky) < 0.02 && Math.abs(skV) < 0.02 && Math.abs(skyV) < 0.02;
    if (!busy && !minimiert) {
      if (ruhig && !zieht) {
        w.style.removeProperty("transform");
      } else {
        /* wabern: leichtes Strecken/Stauchen passend zur Neigung */
        var str = 1 + Math.min(0.04, Math.abs(sk) * 0.004);
        w.style.setProperty("transform", "skewX(" + sk.toFixed(2) + "deg) skewY(" + sky.toFixed(2) + "deg) scaleY(" + str.toFixed(4) + ")", "important");
      }
    }
    if (zieht || !ruhig) {
      requestAnimationFrame(schritt);
    } else {
      laeuft = false;
    }
  }
  function starteSchleife() {
    if (laeuft) return;
    laeuft = true;
    requestAnimationFrame(schritt);
  }

  function ueberwachen() {
    var w = holeWrap();
    if (!w) return;
    kopfStil();
    if (!minBtn || !minBtn.isConnected || minBtn.parentNode !== w) baueMinBtn(w);
    if (!w.dataset.dnxRecFenster) {
      w.dataset.dnxRecFenster = "1";
      var gemerkt = false;
      try { gemerkt = localStorage.getItem(KEY) === "1"; } catch (e) {}
      if (gemerkt) sofortMinimieren();
    }
    if (minimiert) {
      baueKachel();
      if (!busy) {
        // Late layout/profile/DOM updates cannot silently undo the user's minimize state.
        w.style.setProperty("display", "none", "important");
        kachel.style.display = "";
        kachel.style.visibility = "";
      }
      kachelEinordnen();
    }
    if (w.classList.contains("dragging") && !laeuft) starteSchleife();
  }

  /* Oben der Knopf "Receiver": holt ein minimiertes Fenster zurueck */
  document.addEventListener("click", function (e) {
    if (!minimiert) return;
    var t = e.target && e.target.closest ? e.target.closest('[data-toggle-panel="openwebrx-panel-receiver"]') : null;
    if (t) {
      e.preventDefault();
      e.stopImmediatePropagation(); // Do not let the legacy toolbar toggle hide it again.
      wiederHerstellen();
    }
  }, true);

  /* Sofort starten, sobald das Fenster gezogen wird (Klasse "dragging" wird vom Receiver gesetzt) */
  function beobachteKlasse() {
    var w = holeWrap();
    if (!w || w.dataset.dnxRecBeob) return;
    w.dataset.dnxRecBeob = "1";
    new MutationObserver(function () {
      if (w.classList.contains("dragging")) starteSchleife();
    }).observe(w, { attributes: true, attributeFilter: ["class"] });
  }
  document.addEventListener("mousedown", function (e) {
    var w = holeWrap();
    if (w && e.target && w.contains(e.target)) starteSchleife();
  }, true);

  setInterval(function () { ueberwachen(); beobachteKlasse(); }, 400);
  ueberwachen();
  beobachteKlasse();
})();
