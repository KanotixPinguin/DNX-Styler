/* DNX Fenster-Kopf  v1.0
   Einheitliche Titelzeile fuer die DNX-Werkzeugfenster.
   Links: Griff (sechs Punkte) zum Verschieben, dann der Name.
   Rechts: Minimieren (-), Vollbild (Quadrat), Menue (drei Striche), Schliessen (x).
   Das Menue hat fuer jedes Fenster dieselben Punkte. */
(function () {
    "use strict";
    if (window.__dnxFensterKopf) { return; }
    window.__dnxFensterKopf = true;

    var KOPF_H = 26;
    var PRAEFIX = "dnx.kopf2.";
    var STANDARD = "#35ff83";
    var ZIELE = [
        { id: "dnx-iss-fenster",         name: "ISS",              kopf: ".iss-kopf", farbe: STANDARD },
        { id: "dnx-geomagnet-fenster",   name: "Erdmagnetfeld 3D", kopf: ".gm-kopf",  farbe: "#b45bff" },
        { id: "dnx-qrm-fenster",         name: "QRM-Karte",        kopf: ".qrm-kopf", farbe: STANDARD },
        { id: "dnx-dab-fenster",         name: "DNX DAB+",          kopf: null,       schliessKnopf: "#dnx-dab-zu", farbe: STANDARD, griffe: false },
        { id: "dnx-auslastung-fenster",  name: "Bandauslastung",   kopf: ".ba-kopf",  farbe: STANDARD },
        // DNX-DX-DRAG-2: DX uses fixed top-left bounds; spring transforms must not restore CSS translate(-50%,-50%).
        { id: "plugin-window-dxcluster", name: "DX-Cluster",       kopf: null,       farbe: STANDARD, griffe: false, wackel: 0 },
        { id: "plugin-window-audio_filter", name: "Klangregler",      kopf: null,       farbe: STANDARD },
        { id: "dnx-wfpro-panel",          name: "Pegel",            kopf: ".dnx-wfpro-head", farbe: STANDARD, zuKnopf: "#dnx-wfpro-toggle", wackel: 0.35 },
        { id: "dnx-receiver-overlay", name: "Receiver", kopf: "#dnx-receiver-overlay-bar", farbe: STANDARD, minKnopf: "#dnx-receiver-minimize-button", restKnopf: "#dnx-receiver-kachel", wackel: 1, modus: "rotate" },
        { id: "dnx-update-panel",         name: "Jetzt starten",    kopf: null, kopfVon: "#dnx-update-min", farbe: STANDARD, zuKnopf: "#dnx-update-min", zuAuf: "#dnx-update-mini", inhaltSel: "#dnx-update-voll", wackel: 0.5 },
        { id: "dnx-airmarine-window-adsb", name: "ADS-B",            kopf: ".dnx-am-head", ausblenden: ".dnx-am-grip", schliessKnopf: '[data-am-action="close"]', farbe: STANDARD },
        { id: "dnx-airmarine-window-ais",  name: "AIS",              kopf: ".dnx-am-head", ausblenden: ".dnx-am-grip", schliessKnopf: '[data-am-action="close"]', farbe: STANDARD },
        { id: "dnx-weather-win",           name: "DNX Wetter",       kopf: ".dnx-w-head",  ausblenden: "[data-r]", stil: { minWidth: "200px", minHeight: "120px", borderRadius: "8px" }, farbe: STANDARD },
        { id: "dnx-sat-window",            name: "Satelliten",       kopf: "#dnx-sat-head", minKnopf: "#dnx-sat-min", farbe: STANDARD },
        { id: "dnx-ft8-beob-fenster",      name: "FT8-Beobachtung",  kopf: "#dnx-ft8-beob-kopf", farbe: STANDARD, griffe: false },
        { id: "dnx-fm-window",             name: "Favoriten / Scanner", kopf: ".dnx-fm-head", schliessKnopf: '[data-a="close"]', farbe: STANDARD },
        { sel: ".dnx-ex-win",             name: "Sonne",            kopf: null,       farbe: STANDARD }
    ];
    var GRIFF = '<svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true">' +
        '<g fill="currentColor">' +
        '<circle cx="2.5" cy="2.5" r="1.3"/><circle cx="7.5" cy="2.5" r="1.3"/>' +
        '<circle cx="2.5" cy="7" r="1.3"/><circle cx="7.5" cy="7" r="1.3"/>' +
        '<circle cx="2.5" cy="11.5" r="1.3"/><circle cx="7.5" cy="11.5" r="1.3"/>' +
        '</g></svg>';

    var CSS = [
        ".dnx-kopf2{position:absolute;left:0;top:0;right:0;height:" + KOPF_H + "px;box-sizing:border-box;display:flex;align-items:center;gap:3px;padding:0 14px 0 14px;background:linear-gradient(90deg,#0a1218,#121e28);border-bottom:1px solid var(--dnx-k2," + STANDARD + ");cursor:move;user-select:none;z-index:50;font:700 12px Arial,Helvetica,sans-serif;color:#dff3ff;}",
        ".dnx-kopf2 .k2-grip{flex:0 0 auto;width:12px;height:16px;margin:0 3px;color:var(--dnx-k2," + STANDARD + ");}",
        ".dnx-kopf2 .k2-grip svg{display:block;}",
        ".dnx-kopf2 .k2-name{flex:1 1 auto;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:800;color:var(--dnx-k2," + STANDARD + ");}",
        ".dnx-kopf2 button{flex:0 0 auto;width:22px;height:19px;padding:0;margin:0;cursor:pointer;background:#17232d;color:#cfe3ef;border:1px solid #3a4f5e;border-radius:5px;font:800 12px Arial,Helvetica,sans-serif;line-height:16px;}",
        ".dnx-kopf2 button:hover{border-color:var(--dnx-k2," + STANDARD + ");color:#fff;}",
        ".dnx-kopf2-menu{position:fixed;z-index:2147483600;min-width:250px;padding:4px 0;background:#08140e;border:1px solid " + STANDARD + ";border-radius:7px;box-shadow:0 8px 22px rgba(0,0,0,.85);font:600 12px Arial,Helvetica,sans-serif;color:#dff3ff;}",
        ".dnx-kopf2-menu .k2-head{color:" + STANDARD + ";font-weight:800;padding:5px 12px 3px;}",
        ".dnx-kopf2-menu .k2-item{padding:5px 12px;cursor:pointer;white-space:nowrap;}",
        ".dnx-kopf2-menu .k2-item:hover{background:#15301f;color:#fff;}",
        ".dnx-kopf2-menu .k2-sep{border-top:1px solid #1e3a2a;margin:4px 0;}",
        ".dnx-kopf2-kachel{position:fixed;bottom:90px;z-index:2147483600;height:30px;padding:0 12px;box-sizing:border-box;background:#0c141b;border:1px solid " + STANDARD + ";border-radius:8px;font:700 12px Arial,Helvetica,sans-serif;cursor:pointer;white-space:nowrap;}",
        ".k2-g{position:absolute;width:12px;height:12px;box-sizing:border-box;z-index:2147483300;}",
        ".k2-g-nw{left:0;top:0;cursor:nwse-resize;border-left:3px solid var(--dnx-k2," + STANDARD + ");border-top:3px solid var(--dnx-k2," + STANDARD + ");border-top-left-radius:9px;}",
        ".k2-g-ne{right:0;top:0;cursor:nesw-resize;border-right:3px solid var(--dnx-k2," + STANDARD + ");border-top:3px solid var(--dnx-k2," + STANDARD + ");border-top-right-radius:9px;}",
        ".k2-g-sw{left:0;bottom:0;cursor:nesw-resize;border-left:3px solid var(--dnx-k2," + STANDARD + ");border-bottom:3px solid var(--dnx-k2," + STANDARD + ");border-bottom-left-radius:9px;}",
        ".k2-g-se{right:0;bottom:0;cursor:nwse-resize;border-right:3px solid var(--dnx-k2," + STANDARD + ");border-bottom:3px solid var(--dnx-k2," + STANDARD + ");border-bottom-right-radius:9px;}",
    ].join("\n");
    var stil = document.createElement("style");
    stil.id = "dnx-kopf2-css";
    stil.textContent = CSS;
    (document.head || document.documentElement).appendChild(stil);

    var alle = [];
    var kacheln = [];
    var menueOffen = null;

    function lesen(k) { try { return JSON.parse(localStorage.getItem(PRAEFIX + k) || "null"); } catch (e) { return null; } }
    function schreiben(k, v) { try { localStorage.setItem(PRAEFIX + k, JSON.stringify(v)); } catch (e) { } }
    function el(tag, cls, txt) {
        var x = document.createElement(tag);
        if (cls) { x.className = cls; }
        if (txt !== undefined && txt !== null) { x.textContent = txt; }
        return x;
    }
    function sichtbar(x) { return !!x && x.offsetWidth > 0 && x.offsetHeight > 0; }
    function setRect(e, l, t, w, h) {
        e.style.left = Math.round(l) + "px";
        e.style.top = Math.round(t) + "px";
        e.style.width = Math.round(w) + "px";
        e.style.height = Math.round(h) + "px";
        e.style.right = "auto";
        e.style.bottom = "auto";
    }
    function rechteck(z) {
        var r = z.el.getBoundingClientRect();
        return { l: r.left, t: r.top, w: z.el.offsetWidth, h: z.el.offsetHeight };
    }
    function speichern(z) {
        if (z.zust !== "normal") { return; }
        var l = parseFloat(z.el.style.left), t = parseFloat(z.el.style.top);
        if (!isFinite(l) || !isFinite(t)) { return; }
        schreiben(z.key, { l: l, t: t, deck: z.deck || 100 });
    }

    /* ---------------------------------------------------- Minimiert-Kacheln */
    /* Kacheln fliessen von links nach rechts mit kleinem Abstand. Erreicht eine
       Reihe die Mitte der Leiste (dort beginnen ADC/QRM), geht es in die
       naechste Reihe darueber. */
    function kachelLayout() {
        if(window.DNXTaskRail){window.DNXTaskRail.layout();return;}
        var START = 12, ABSTAND = 6, REIHE_H = 36, BASIS = 90;
        var maxX = Math.round(window.innerWidth * 0.38);
        var x = START, reihe = 0;
        kacheln.forEach(function (z) {
            var b = z.kachel.offsetWidth || 120;
            if (x + b > maxX && x > START) { reihe++; x = START; }
            z.kachel.style.left = x + "px";
            z.kachel.style.bottom = (BASIS + reihe * REIHE_H) + "px";
            x += b + ABSTAND;
        });
    }
    function kachelEntfernen(z) {
        window.DNXTaskRail?.remove("kopf:" + z.key);
        if (z.kachel) {
            if (z.kachel.parentNode) { z.kachel.parentNode.removeChild(z.kachel); }
            z.kachel = null;
        }
        kacheln = kacheln.filter(function (x) { return x !== z; });
        kachelLayout();
    }
    function kachelZeigen(z) {
        var k = el("button", "dnx-kopf2-kachel", "\u25B4 " + z.name);
        k.type = "button";
        k.style.color = z.farbe;
        k.style.borderColor = z.farbe;
        k.addEventListener("click", function () { wiederherstellen(z); });
        document.body.appendChild(k);
        z.kachel = k;
        kacheln.push(z);
        window.DNXTaskRail?.adopt("kopf:" + z.key, k);
        kachelLayout();
    }

    /* ------------------------------------------------------------- Aktionen */
    var DAUER = 460;

    /* Genie-Effekt wie beim Receiver: Fenster streckt sich, wird unscharf und landet in der Kachel */
    function fliegen(z, dx, dy, s, rueck) {
        var w = z.el;
        if (!w.animate) { return null; }
        var ein = { transform: "translate(0px,0px) scale(1)", opacity: 1, filter: "blur(0px)" };
        var aus = { transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")", opacity: 0.15, filter: "blur(4px)" };
        var mitte = {
            transform: "translate(" + (dx * 0.55) + "px," + (dy * 0.6) + "px) scale(" + (s * 1.5 + 0.2) + "," + (s * 1.1 + 0.2) + ") skewX(" + (dx > 0 ? -12 : 12) + "deg)",
            opacity: 0.7, filter: "blur(1.5px)"
        };
        var frames;
        if (rueck) { aus.offset = 0; mitte.offset = 0.55; ein.offset = 1; frames = [aus, mitte, ein]; }
        else { ein.offset = 0; mitte.offset = 0.45; aus.offset = 1; frames = [ein, mitte, aus]; }
        z.busy = true;
        return w.animate(frames, { duration: DAUER, easing: "ease-in-out", fill: "forwards" });
    }

    function minimieren(z) {
        if (z.minKnopf) {
            var mb = z.el.querySelector(z.minKnopf);
            if (mb) { mb.click(); }
            return;
        }
        if (z.busy || (z.zust !== "normal" && z.zust !== "max")) { return; }
        z.feder.zieht = false;
        if (z.el.id === "plugin-window-dxcluster") { z.el.style.setProperty("transform", "none", "important"); }
        else { z.el.style.removeProperty("transform"); }
        z.merk = rechteck(z);
        z.zust = "min";
        kachelZeigen(z);
        var t = z.kachel.getBoundingClientRect();
        z.kachel.style.visibility = "hidden";
        var r = z.el.getBoundingClientRect();
        var s = Math.max(0.05, Math.min(t.width / Math.max(1, r.width), t.height / Math.max(1, r.height)));
        var dx = (t.left + t.width / 2) - (r.left + r.width / 2);
        var dy = (t.top + t.height / 2) - (r.top + r.height / 2);
        var a = fliegen(z, dx, dy, s, false);
        var fertig = function () {
            z.el.style.setProperty("display", "none", "important");
            if (z.kachel) { z.kachel.style.visibility = ""; }
            z.busy = false;
            if (a) { a.cancel(); }
        };
        if (a) { a.onfinish = fertig; } else { fertig(); }
    }
    function wiederherstellen(z) {
        if (z.restKnopf && z.zust === "aus") {
            var rk = document.querySelector(z.restKnopf);
            if (rk) { rk.click(); }
            return;
        }
        if (z.busy) { return; }
        if (z.zust === "min") {
            var t = z.kachel ? z.kachel.getBoundingClientRect() : null;
            z.zust = "normal";
            if (z.el.id === "plugin-window-dxcluster") { z.el.style.display = "flex"; }
            else { z.el.style.removeProperty("display"); }
            if (z.merk) { setRect(z.el, z.merk.l, z.merk.t, z.merk.w, z.merk.h); }
            var r = z.el.getBoundingClientRect();
            var a = null;
            if (t && t.width > 0 && r.width > 0) {
                var s = Math.max(0.05, Math.min(t.width / r.width, t.height / r.height));
                var dx = (t.left + t.width / 2) - (r.left + r.width / 2);
                var dy = (t.top + t.height / 2) - (r.top + r.height / 2);
                a = fliegen(z, dx, dy, s, true);
            }
            var ende = function () {
                if (a) { a.cancel(); }
                z.busy = false;
                kachelEntfernen(z);
                speichern(z);
            };
            if (a) { a.onfinish = ende; } else { ende(); }
        } else if (z.zust === "max") {
            z.zust = "normal";
            if (z.merk) { setRect(z.el, z.merk.l, z.merk.t, z.merk.w, z.merk.h); }
            speichern(z);
        } else if (z.zust === "aus") {
            z.el.style.display = "";
            z.zust = "normal";
            speichern(z);
        }
    }

    /* Feder beim Verschieben: das Fenster neigt sich in Zugrichtung und schwingt danach zurueck (wie beim Receiver) */
    function federSchritt(z) {
        var f = z.feder, w = z.el;
        var L = parseFloat(w.style.left), T = parseFloat(w.style.top);
        if (!isNaN(L) && !isNaN(T)) {
            if (f.lx !== null) { f.vx = L - f.lx; f.vy = T - f.ly; }
            f.lx = L; f.ly = T;
        }
        var ok = !z.busy && z.zust === "normal";
        var zieht = f.zieht && ok;
        var zielX = zieht ? Math.max(-10, Math.min(10, f.vx * 0.9)) * z.wackel : 0;
        var zielY = zieht ? Math.max(-6, Math.min(6, f.vy * 0.6)) * z.wackel : 0;
        f.skV += (zielX - f.sk) * 0.2 - f.skV * 0.18; f.sk += f.skV;
        f.skyV += (zielY - f.sky) * 0.2 - f.skyV * 0.18; f.sky += f.skyV;
        var ruhig = Math.abs(f.sk) < 0.02 && Math.abs(f.sky) < 0.02 && Math.abs(f.skV) < 0.02 && Math.abs(f.skyV) < 0.02;
        if (ok && z.modus === "rotate") {
            if (ruhig && !zieht) { w.style.removeProperty("rotate"); }
            else { w.style.setProperty("rotate", (f.sk * 0.6).toFixed(2) + "deg"); }
        } else if (ok) {
            if (ruhig && !zieht) { w.style.removeProperty("transform"); }
            else {
                var str = 1 + Math.min(0.04, Math.abs(f.sk) * 0.004);
                w.style.setProperty("transform", "skewX(" + f.sk.toFixed(2) + "deg) skewY(" + f.sky.toFixed(2) + "deg) scaleY(" + str.toFixed(4) + ")", "important");
            }
        }
        if (f.zieht || !ruhig) { requestAnimationFrame(function () { federSchritt(z); }); }
        else { f.laeuft = false; }
    }
    /* Der Styler setzt die Pegel-Position fest, solange er den Nutzer nicht ziehen sieht.
       Ein Mausklick auf dessen Kopfzeile (ausgeblendet, aber vorhanden) sagt ihm das. */
    function pegelMerken(z) {
        if (z.el.id !== "dnx-wfpro-panel") { return; }
        var k = z.el.querySelector(".dnx-wfpro-head");
        if (k) { try { k.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); } catch (x) { } }
    }
    function starteFeder(z) {
        if (z.feder.laeuft) { return; }
        z.feder.laeuft = true;
        requestAnimationFrame(function () { federSchritt(z); });
    }

    function vollbild(z) {
        if (z.zust === "max") { wiederherstellen(z); return; }
        if (z.zust === "min") { wiederherstellen(z); }
        if (z.zust !== "normal") { return; }
        z.merk = rechteck(z);
        setRect(z.el, 0, 0, window.innerWidth, window.innerHeight);
        z.zust = "max";
    }
    function zusammen(z) {
        if (z.zust !== "normal") { return; }
        if (z.zuKnopf) {
            var inh = z.inhaltSel ? z.el.querySelector(z.inhaltSel) : null;
            var aufMachen = !!(inh && inh.style.display === "none" && z.zuAuf);
            var kn = z.el.querySelector(aufMachen ? z.zuAuf : z.zuKnopf);
            if (kn) { kn.click(); }
            return;
        }
        if (!z.zu) {
            z.hVorZu = z.el.offsetHeight;
            z.el.style.height = KOPF_H + "px";
            z.zu = true;
        } else {
            z.el.style.height = (z.hVorZu || 400) + "px";
            z.zu = false;
        }
    }
    function mittig(z) {
        if (z.zust === "max" || z.zust === "min") { wiederherstellen(z); }
        if (z.zust !== "normal") { return; }
        var w = z.el.offsetWidth, h = z.el.offsetHeight;
        setRect(z.el, (window.innerWidth - w) / 2, (window.innerHeight - h) / 2, w, h);
        speichern(z);
    }
    function groesseReset(z) {
        if (z.zust === "max" || z.zust === "min") { wiederherstellen(z); }
        if (z.zust !== "normal") { return; }
        var r = rechteck(z);
        setRect(z.el, r.l, r.t, 380, 400);
        z.zu = false;
        speichern(z);
    }
    function andocken(z, seite) {
        if (z.zust === "max" || z.zust === "min") { wiederherstellen(z); }
        if (z.zust !== "normal") { return; }
        var W = window.innerWidth, H = window.innerHeight;
        if (seite === "links") { setRect(z.el, 0, 0, W / 2, H); }
        else if (seite === "rechts") { setRect(z.el, W / 2, 0, W / 2, H); }
        else if (seite === "oben") { setRect(z.el, 0, 0, W, H / 2); }
        else { setRect(z.el, 0, H / 2, W, H / 2); }
        speichern(z);
    }
    function deckkraft(z, p) {
        z.deck = p;
        z.el.style.opacity = String(p / 100);
        speichern(z);
    }
    function schliessen(z) {
        if (z.minKnopf) { minimieren(z); return; }
        if (z.schliessKnopf) {
            /* Eigener Schliessen-Knopf des Werkzeugs, damit dessen Merkliste mitzieht (sonst oeffnet es sich wieder) */
            var sk = z.el.querySelector(z.schliessKnopf);
            if (sk) { setTimeout(function () { sk.click(); }, 0); }
        }
        if (z.zust === "min") { kachelEntfernen(z); }
        z.el.style.display = "none";
        z.zust = "aus";
    }
    function allen(f) {
        alle.slice().forEach(function (x) { if (x.zust !== "aus") { f(x); } });
    }

    /* ------------------------------------------------------------------ Menue */
    function menueSchliessen() {
        if (menueOffen && menueOffen.parentNode) { menueOffen.parentNode.removeChild(menueOffen); }
        menueOffen = null;
    }
    function menueZeigen(z, knopf) {
        menueSchliessen();
        var m = el("div", "dnx-kopf2-menu");
        function kopf(t) { m.appendChild(el("div", "k2-head", t)); }
        function punkt(t, f) {
            var p = el("div", "k2-item", t);
            p.addEventListener("click", function (ev) {
                ev.stopPropagation();
                menueSchliessen();
                f();
            });
            m.appendChild(p);
        }
        function trenn() { m.appendChild(el("div", "k2-sep")); }

        kopf("Fenstereigenschaften");
        m.appendChild(el("div", "k2-item", z.name));
        punkt("Minimieren", function () { minimieren(z); });
        punkt("Wiederherstellen", function () { wiederherstellen(z); });
        punkt("Zusammenrollen / aufrollen", function () { zusammen(z); });
        punkt("Vollbild / zur\u00FCck", function () { vollbild(z); });
        punkt("Mittig setzen", function () { mittig(z); });
        punkt("Gr\u00F6\u00DFe zur\u00FCcksetzen 380\u00D7400", function () { groesseReset(z); });
        trenn();
        kopf("Alle Fenster");
        punkt("Alle minimieren", function () { allen(minimieren); });
        punkt("Alle wiederherstellen", function () { allen(wiederherstellen); });
        punkt("Alle Fenster schlie\u00DFen", function () { allen(schliessen); });
        trenn();
        kopf("Andocken");
        punkt("Links", function () { andocken(z, "links"); });
        punkt("Rechts", function () { andocken(z, "rechts"); });
        punkt("Oben", function () { andocken(z, "oben"); });
        punkt("Unten", function () { andocken(z, "unten"); });
        trenn();
        kopf("Deckkraft");
        punkt("100 %", function () { deckkraft(z, 100); });
        punkt("75 %", function () { deckkraft(z, 75); });
        punkt("50 %", function () { deckkraft(z, 50); });
        trenn();
        punkt("Schlie\u00DFen", function () { schliessen(z); });

        document.body.appendChild(m);
        menueOffen = m;
        var r = knopf.getBoundingClientRect();
        var mw = m.offsetWidth, mh = m.offsetHeight;
        var l = Math.min(r.left, window.innerWidth - mw - 6);
        var t = r.bottom + 4;
        if (t + mh > window.innerHeight) { t = Math.max(6, r.top - mh - 4); }
        m.style.left = Math.max(6, l) + "px";
        m.style.top = t + "px";
    }

    /* ----------------------------------------------------- Ecken zum Vergroessern */
    var ECKEN = ["nw", "ne", "sw", "se"];
    function griffeBauen(e, z) {
        ECKEN.forEach(function (k) {
            var g = el("div", "k2-g k2-g-" + k);
            g.addEventListener("pointerdown", function (ev) { groesseZiehen(e, z, k, ev); });
            e.appendChild(g);
        });
    }
    function groesseZiehen(e, z, k, ev) {
        if (ev.button !== 0 || z.zust !== "normal") { return; }
        ev.preventDefault();
        ev.stopPropagation();
        var r = e.getBoundingClientRect();
        var L = r.left, T = r.top, W = r.width, H = r.height;
        var sx = ev.clientX, sy = ev.clientY;
        e.style.left = L + "px";
        e.style.top = T + "px";
        e.style.right = "auto";
        e.style.bottom = "auto";
        var g = ev.currentTarget;
        try { g.setPointerCapture(ev.pointerId); } catch (x) { }
        function mv(q) {
            var dx = q.clientX - sx, dy = q.clientY - sy;
            var nl = L, nt = T, nw = W, nh = H;
            if (k.indexOf("e") >= 0) { nw = Math.max(200, W + dx); }
            if (k.indexOf("s") >= 0) { nh = Math.max(120, H + dy); }
            if (k.indexOf("w") >= 0) { nw = Math.max(200, W - dx); nl = L + (W - nw); }
            if (k.indexOf("n") >= 0) { nh = Math.max(120, H - dy); nt = T + (H - nh); }
            e.style.left = Math.round(nl) + "px";
            e.style.top = Math.round(nt) + "px";
            e.style.width = Math.round(nw) + "px";
            e.style.height = Math.round(nh) + "px";
        }
        function ende() {
            g.removeEventListener("pointermove", mv);
            g.removeEventListener("pointerup", ende);
            g.removeEventListener("pointercancel", ende);
            speichern(z);
        }
        g.addEventListener("pointermove", mv);
        g.addEventListener("pointerup", ende);
        g.addEventListener("pointercancel", ende);
    }

    /* DNX_SAT_CHROME_DRAG_12_BEGIN: only the heavy satellite window.
       Keep left/top stable while moving; composite one translation per frame.
       Other tool windows retain their existing motion and spring behaviour. */
    function satellitenZiehen(e, z, bar, ev) {
        if (z.satDragEnd) { return; }
        ev.preventDefault();
        var r = e.getBoundingClientRect(), id = ev.pointerId;
        var startX = ev.clientX, startY = ev.clientY, left = r.left, top = r.top;
        var nextLeft = left, nextTop = top, frame = 0, ended = false;
        var maxLeft = Math.max(0, window.innerWidth - 80);
        var maxTop = Math.max(0, window.innerHeight - KOPF_H);
        var props = {};
        ["transform", "will-change"].forEach(function (key) {
            props[key] = [e.style.getPropertyValue(key), e.style.getPropertyPriority(key)];
        });
        function signal(active) {
            e.dispatchEvent(new CustomEvent("dnx-satellite-window-drag", { detail: { active: active } }));
        }
        signal(true);
        e.style.setProperty("will-change", "transform");
        function paint() {
            frame = 0;
            if (ended) { return; }
            e.style.setProperty("transform", "translate3d(" + (nextLeft - left) + "px," + (nextTop - top) + "px,0)", "important");
        }
        function move(event) {
            if (event.pointerId !== id || ended) { return; }
            nextLeft = Math.max(0, Math.min(maxLeft, left + event.clientX - startX));
            nextTop = Math.max(0, Math.min(maxTop, top + event.clientY - startY));
            if (!frame) { frame = requestAnimationFrame(paint); }
        }
        function end(event) {
            if (ended || (event && event.pointerId !== undefined && event.pointerId !== id)) { return; }
            if (event && event.type === "pointerup") { move(event); }
            ended = true;
            if (frame) { cancelAnimationFrame(frame); frame = 0; }
            bar.removeEventListener("pointermove", move);
            bar.removeEventListener("pointerup", end);
            bar.removeEventListener("pointercancel", end);
            bar.removeEventListener("lostpointercapture", end);
            window.removeEventListener("blur", end);
            window.removeEventListener("resize", end);
            document.removeEventListener("visibilitychange", hidden);
            e.style.left = Math.round(nextLeft) + "px";
            e.style.top = Math.round(nextTop) + "px";
            e.style.right = "auto"; e.style.bottom = "auto";
            Object.keys(props).forEach(function (key) {
                if (props[key][0]) { e.style.setProperty(key, props[key][0], props[key][1]); }
                else { e.style.removeProperty(key); }
            });
            z.satDragEnd = null;
            try { if (bar.hasPointerCapture(id)) { bar.releasePointerCapture(id); } } catch (_) { }
            speichern(z);
            signal(false);
        }
        function hidden() { if (document.hidden) { end(); } }
        z.satDragEnd = end;
        bar.addEventListener("pointermove", move);
        bar.addEventListener("pointerup", end);
        bar.addEventListener("pointercancel", end);
        bar.addEventListener("lostpointercapture", end);
        window.addEventListener("blur", end);
        window.addEventListener("resize", end);
        document.addEventListener("visibilitychange", hidden);
        try { bar.setPointerCapture(id); } catch (_) { end(); }
    }
    /* DNX_SAT_CHROME_DRAG_12_END */

    /* ----------------------------------------------------------- Titelzeile */
    function anhaengen(e, ziel, index) {
        e.__dnxKopf2 = true;
        var key = ziel.id || ("sonne-" + index);
        var z = {
            el: e, key: key, name: ziel.name, farbe: ziel.farbe,
            zust: "normal", merk: null, zu: false, hVorZu: 0, deck: 100, kachel: null,
            zuKnopf: ziel.zuKnopf || null, minKnopf: ziel.minKnopf || null, schliessKnopf: ziel.schliessKnopf || null, restKnopf: ziel.restKnopf || null, zuAuf: ziel.zuAuf || null, inhaltSel: ziel.inhaltSel || null, bar: null, wackel: (typeof ziel.wackel === "number") ? ziel.wackel : 1, kopfSel: ziel.kopf || null, klasseDrag: !!ziel.klasseDrag, modus: ziel.modus || "transform", busy: false, feder: { sk: 0, sky: 0, skV: 0, skyV: 0, vx: 0, vy: 0, lx: null, ly: null, zieht: false, laeuft: false }
        };
        if (window.getComputedStyle(e).position === "static") { e.style.position = "absolute"; }
        if (ziel.schliessKnopf && window.MutationObserver) {
            /* Schliesst das Werkzeug auch dann richtig, wenn es von aussen ausgeblendet wird (z. B. DNX Werkzeuge aus).
               Die Mikrotask laeuft vor dem Werkzeug-eigenen Oeffnen-Takt, dadurch bleibt die Merkliste auf "zu". */
            new MutationObserver(function () {
                if (z.zust === "normal" && e.style.display === "none") {
                    z.zust = "aus";
                    var sk2 = e.querySelector(ziel.schliessKnopf);
                    if (sk2) { sk2.click(); }
                    if (typeof window.fmOffenMerken === "function") { try { window.fmOffenMerken(false); } catch (x) { } }
                }
            }).observe(e, { attributes: true, attributeFilter: ["style"] });
        }
        e.style.setProperty("--dnx-k2", ziel.farbe);
        if (ziel.kopf) {
            var alt = e.querySelector(ziel.kopf);
            if (alt) {
                /* Abstand der alten Kopfzeile bleibt erhalten, sonst ueberdeckt die neue Leiste den Inhalt */
                var altH = alt.offsetHeight;
                alt.style.display = "none";
                if (altH > 0) { e.style.paddingTop = ((parseFloat(getComputedStyle(e).paddingTop) || 0) + altH) + "px"; }
            }
        }
        if (ziel.ausblenden) {
            Array.prototype.forEach.call(e.querySelectorAll(ziel.ausblenden), function (x) { x.style.display = "none"; });
        }
        /* Eigene Rahmen-/Groessenvorgaben des Werkzeugs an die neue Darstellung angleichen */
        if (ziel.stil) {
            Object.keys(ziel.stil).forEach(function (k) { e.style.setProperty(k.replace(/[A-Z]/g, function (c) { return "-" + c.toLowerCase(); }), ziel.stil[k], "important"); });
        }
        if (ziel.innenStil) {
            Object.keys(ziel.innenStil).forEach(function (sel) {
                Array.prototype.forEach.call(e.querySelectorAll(sel), function (x) {
                    Object.keys(ziel.innenStil[sel]).forEach(function (k) { x.style.setProperty(k, ziel.innenStil[sel][k], "important"); });
                });
            });
        }
        if (ziel.minKnopf) {
            var mk = e.querySelector(ziel.minKnopf);
            if (mk) { mk.style.display = "none"; }
        }
        if (ziel.kopfVon) {
            var kv = e.querySelector(ziel.kopfVon);
            if (kv && kv.parentNode) { kv.parentNode.style.display = "none"; }
        }

        var g = lesen(key);
        if (g && isFinite(g.l) && isFinite(g.t)) {
            e.style.left = g.l + "px";
            e.style.top = g.t + "px";
            e.style.right = "auto";
            e.style.bottom = "auto";
        }

        var bar = el("div", "dnx-kopf2");
        bar.style.setProperty("--dnx-k2", ziel.farbe);
        var grip = el("span", "k2-grip");
        grip.innerHTML = GRIFF;
        bar.appendChild(grip);
        bar.appendChild(el("span", "k2-name", ziel.name));

        function knopf(txt, titel, f) {
            var b = el("button", null, txt);
            b.type = "button";
            b.title = titel;
            /* Ausloesung ueber pointerdown: Manche Werkzeuge (z. B. Scanner) stoppen Klicks in ihrem Fenster
               schon in der Erfassungsphase. pointerdown kommt trotzdem durch. Der nachfolgende click wird ignoriert. */
            var ausgeloest = false;
            b.addEventListener("pointerdown", function (ev) {
                if (ev.button !== 0) { return; }
                ev.stopPropagation();
                ausgeloest = true;
                f(b);
            });
            b.addEventListener("click", function (ev) {
                ev.stopPropagation();
                if (ausgeloest) { ausgeloest = false; return; }
                f(b);
            });
            bar.appendChild(b);
            return b;
        }
        knopf("\u2212", "Minimieren (bleibt unten links)", function () { minimieren(z); });
        knopf("\u25A1", "Vollbild / zur\u00FCck", function () { vollbild(z); });
        knopf("\u2261", "Men\u00FC", function (b) {
            if (menueOffen) { menueSchliessen(); } else { menueZeigen(z, b); }
        });
        knopf("\u00D7", "Schlie\u00DFen", function () { schliessen(z); });
        e.insertBefore(bar, e.firstChild);
        z.bar = bar;
        if (e.id === "dnx-sat-window" || e.id === "plugin-window-dxcluster") { bar.style.touchAction = "none"; }
        if (ziel.griffe !== false) { griffeBauen(e, z); }

        var zieh = null;
        bar.addEventListener("pointerdown", function (ev) {
            if (ev.button !== 0 || z.zust !== "normal") { return; }
            if (ev.target && ev.target.closest && ev.target.closest("button")) { return; }
            if (e.id === "dnx-sat-window") { satellitenZiehen(e, z, bar, ev); return; }
            var r = e.getBoundingClientRect();
            zieh = { x: ev.clientX, y: ev.clientY, l: r.left, t: r.top };
            if (z.klasseDrag) { e.classList.add("dragging"); }
            try { bar.setPointerCapture(ev.pointerId); } catch (x) { }
            if (z.wackel > 0) {
                z.feder.zieht = true;
                pegelMerken(z);
                starteFeder(z);
            }
        });
        bar.addEventListener("pointermove", function (ev) {
            if (!zieh) { return; }
            var l = zieh.l + ev.clientX - zieh.x;
            var t = zieh.t + ev.clientY - zieh.y;
            l = Math.max(0, Math.min(window.innerWidth - 80, l));
            t = Math.max(0, Math.min(window.innerHeight - KOPF_H, t));
            e.style.left = Math.round(l) + "px";
            e.style.top = Math.round(t) + "px";
            e.style.right = "auto";
            e.style.bottom = "auto";
        });
        function zieheEnde() {
            if (zieh) {
                zieh = null;
                z.feder.zieht = false;
                if (z.klasseDrag) { e.classList.remove("dragging"); }
                speichern(z);
            }
        }
        bar.addEventListener("pointerup", zieheEnde);
        bar.addEventListener("pointercancel", zieheEnde);

        if (g && isFinite(g.l) && isFinite(g.t)) { pegelMerken(z); }
        if (g && g.deck && g.deck !== 100) { deckkraft(z, g.deck); }
        alle.push(z);
    }

    document.addEventListener("pointerdown", function (ev) {
        if (!menueOffen || menueOffen.contains(ev.target)) { return; }
        if (ev.target && ev.target.closest && ev.target.closest(".dnx-kopf2 button")) { return; }
        menueSchliessen();
    }, true);

    function scan() {
        try {
            alle = alle.filter(function (z) {
                if (document.body.contains(z.el)) { return true; }
                if (z.zust === "min") { kachelEntfernen(z); }
                return false;
            });
            ZIELE.forEach(function (ziel, i) {
                var liste = ziel.id
                    ? [document.getElementById(ziel.id)]
                    : Array.prototype.slice.call(document.querySelectorAll(ziel.sel));
                liste.forEach(function (e, j) {
                    if (!e || e.__dnxKopf2 || !sichtbar(e)) { return; }
                    anhaengen(e, ziel, i * 10 + j);
                });
            });
            alle.forEach(function (z) {
                if (z.bar && !z.el.contains(z.bar)) {
                    z.el.insertBefore(z.bar, z.el.firstChild);
                }
                if (z.kopfSel) {
                    var ko = z.el.querySelector(z.kopfSel);
                    if (ko) { ko.style.display = "none"; }
                }
                if (z.minKnopf) {
                    var mk2 = z.el.querySelector(z.minKnopf);
                    if (mk2) { mk2.style.display = "none"; }
                }
                if (z.inhaltSel && z.bar) {
                    var inh2 = z.el.querySelector(z.inhaltSel);
                    z.bar.style.display = (inh2 && inh2.style.display === "none") ? "none" : "";
                }
                if (z.busy) { return; }
                if (z.zust === "aus" && sichtbar(z.el)) { z.zust = "normal"; }
                else if (z.zust === "min" && z.el.style.display !== "none") { kachelEntfernen(z); z.zust = "normal"; }
                else if (z.zust === "normal" && z.el.style.display === "none") { z.zust = "aus"; }
            });
        } catch (err) { }
    }
    window.addEventListener("resize", kachelLayout);
    window.__dnxFensterKopfScan = scan;
    scan();
    setInterval(scan, 1500);
})();
