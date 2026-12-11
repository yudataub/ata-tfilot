// "🧭 לאן מתפללים?" – a compass to Jerusalem on kol-toda.co.il/ata-tfilot/ (user's request 11.12.2026).
// Location from the browser (not saved, not sent) → bearing to the Temple site; the phone's compass turns the arrow.
// Halacha: Brachot 30a, Shulchan Aruch OC 94:1 – in Eretz Yisrael one faces Jerusalem, and in Jerusalem the Mikdash.
(function () {
  "use strict";
  var MIKDASH = { lat: 31.77805, lon: 35.23540 };            // Even HaShetiya (Kodesh HaKodashim)
  var ATA = { lat: 32.8065, lon: 35.1055 };                  // fallback: the middle of Kiryat Ata
  var DECL = 5;                                                // magnetic declination in Israel (~5° east, 2026)
  var here = null, bearing = null, heading = null, gotCompass = false, alignedOnce = false, ov = null, lastT = 0;

  var css = "" +
    ".kvbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;font:inherit;font-weight:800;font-size:17px;border:0;border-radius:16px;padding:12px 16px;margin:0 0 14px;background:linear-gradient(135deg,#1e3a8a,#6b47a6);color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(40,40,120,.22)}" +
    ".kvov{position:fixed;inset:0;z-index:9999;background:linear-gradient(160deg,#0f1b4d,#3b2a6e);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:18px 16px 24px;overflow-y:auto;text-align:center;font-family:Heebo,Arial,sans-serif}" +
    ".kvov h2{margin:6px 0 2px;font-family:'Frank Ruhl Libre',serif;font-size:28px}" +
    ".kvov .kvsub{opacity:.85;font-size:15px;margin:0 0 10px;max-width:420px}" +
    ".kvx{position:absolute;top:12px;left:12px;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:22px;width:44px;height:44px;border-radius:50%;cursor:pointer}" +
    ".kvdial{position:relative;width:min(74vw,320px);height:min(74vw,320px);margin:40px auto 10px}" +
    ".kvring{position:absolute;inset:0;border-radius:50%;border:3px solid rgba(255,255,255,.35);background:radial-gradient(circle,#24357a 0%,#16225a 70%);transition:transform .15s linear}" +
    ".kvring span{position:absolute;left:50%;top:50%;font-weight:800;font-size:18px;width:30px;margin-left:-15px;margin-top:-13px}" +
    ".kvarrow{position:absolute;inset:0;transition:transform .15s linear;opacity:0}.kvarrow.on{opacity:1}" +
    ".kvarrow .a{position:absolute;left:50%;top:7%;width:0;height:0;margin-left:-26px;border-left:26px solid transparent;border-right:26px solid transparent;border-bottom:62px solid #F5C842;filter:drop-shadow(0 3px 6px rgba(0,0,0,.4))}" +
    ".kvarrow .s{position:absolute;left:50%;top:calc(7% + 58px);width:12px;margin-left:-6px;height:30%;background:#F5C842;border-radius:0 0 6px 6px}" +
    ".kvarrow .lbl{position:absolute;left:0;right:0;top:-34px;font-weight:800;font-size:16px;color:#FFE38A}" +
    ".kvhow{font-size:14px;opacity:.85;margin:2px 0 4px}" +
    ".kvme{position:absolute;left:50%;top:-14px;margin-left:-11px;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-top:16px solid #fff}" +
    ".kvc{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#fff}" +
    ".kvst{font-size:21px;font-weight:800;min-height:32px;margin:4px 0}" +
    ".kvst.ok{color:#7CF29C}" +
    ".kvinfo{font-size:15px;opacity:.92;max-width:430px;line-height:1.7}" +
    ".kvgo{font:inherit;font-weight:800;font-size:17px;border:0;border-radius:999px;padding:11px 22px;margin:10px 4px 0;background:#F5C842;color:#1c2340;cursor:pointer}" +
    ".kvnote{font-size:13px;opacity:.75;max-width:430px;margin-top:14px;line-height:1.6}" +
    ".kvov.aligned .kvring{border-color:#7CF29C;box-shadow:0 0 0 6px rgba(124,242,156,.25)}" +
    ".kvov.aligned .kvarrow .a{border-bottom-color:#7CF29C}.kvov.aligned .kvarrow .s{background:#7CF29C}";

  function rad(d) { return d * Math.PI / 180; }
  function bear(a, b) {
    var y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat)),
      x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }
  function km(a, b) {
    var d = Math.sin(rad(b.lat - a.lat) / 2), e = Math.sin(rad(b.lon - a.lon) / 2);
    return 6371 * 2 * Math.asin(Math.sqrt(d * d + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * e * e));
  }
  function dirName(b) {
    var n = ["צפון", "צפון-מזרח", "מזרח", "דרום-מזרח", "דרום", "דרום-מערב", "מערב", "צפון-מערב"];
    return n[Math.round(b / 45) % 8];
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function $(id) { return document.getElementById(id); }

  function build() {
    ov = el("div", "kvov"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "כיוון ירושלים");
    ov.innerHTML = '<button class="kvx" id="kvx" aria-label="סגירה">✕</button>' +
      '<h2>🧭 לאן מתפללים?</h2><p class="kvsub">"והתפללו אליך דרך ארצם... והעיר אשר בחרת" – מתפללים לכיוון ירושלים והמקדש</p>' +
      '<div class="kvdial"><div class="kvring" id="kvring"></div>' +
      '<div class="kvarrow" id="kvarrow"><div class="lbl">ירושלים</div><div class="a"></div><div class="s"></div></div><div class="kvme"></div><div class="kvc"></div></div>' +
      '<div class="kvhow">מחזיקים את הטלפון שטוח, החלק העליון קדימה (▼ = לאן אתם פונים)</div>' +
      '<div class="kvst" id="kvst">מאתר את המקום שלך…</div><div class="kvinfo" id="kvinfo"></div><div id="kvbtns"></div>' +
      '<div class="kvnote">המיקום לא נשמר ולא נשלח לשום מקום. מצפן של טלפון יכול לטעות ליד מתכת, מגנטים או רמקול – אם החץ קופץ, הזיזו את הטלפון באוויר בצורת 8 כמה פעמים. ' +
      'בבית הכנסת עומדים כמו הציבור, לכיוון ארון הקודש. (ברכות ל ע"א; שולחן ערוך אורח חיים צד, א)</div>';
    document.body.appendChild(ov);
    // letters around the ring
    var ring = $("kvring"); ring.innerHTML = "";
    [["צ", 0], ["מז", 90], ["ד", 180], ["מע", 270]].forEach(function (p) {
      var s = el("span", null, p[0]), ang = rad(p[1]), R = 0.42;
      s.style.left = (50 + Math.sin(ang) * R * 100) + "%"; s.style.top = (50 - Math.cos(ang) * R * 100) + "%";
      if (p[0] === "צ") { s.style.color = "#ff8a8a"; }
      ring.appendChild(s);
    });
    for (var d = 0; d < 360; d += 30) { if (d % 90 === 0) continue; var t = el("span", null, "·"); var a = rad(d); t.style.left = (50 + Math.sin(a) * 42) + "%"; t.style.top = (50 - Math.cos(a) * 42) + "%"; t.style.opacity = ".6"; ring.appendChild(t); }
    $("kvx").onclick = close;
    document.addEventListener("keydown", esc);
  }
  function esc(e) { if (e.key === "Escape") close(); }
  function close() {
    window.removeEventListener("deviceorientationabsolute", onAbs, true);
    window.removeEventListener("deviceorientation", onOri, true);
    document.removeEventListener("keydown", esc);
    if (ov) { ov.remove(); ov = null; }
    document.body.style.overflow = "";
  }

  function open() {
    alignedOnce = false; gotCompass = false; heading = null;
    build(); document.body.style.overflow = "hidden";
    startCompass();                     // must start inside the click (iPhone asks for permission)
    if (!navigator.geolocation) { setHere(ATA, true); return; }
    navigator.geolocation.getCurrentPosition(function (p) { setHere({ lat: p.coords.latitude, lon: p.coords.longitude }, false); },
      function () { setHere(ATA, true); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  }
  function setHere(pos, fallback) {
    if (!ov) return;
    here = pos; bearing = bear(here, MIKDASH);
    var d = km(here, MIKDASH), info = $("kvinfo");
    var inJlm = d < 12;
    info.innerHTML = (fallback ? "לא קיבלתי מיקום, אז חישבתי לפי מרכז קרית אתא.<br>" : "") +
      (inJlm ? "אתם בירושלים – מתפללים לכיוון המקדש (הר הבית), " : "ירושלים במרחק " + Math.round(d) + " ק\"מ, ") +
      "לכיוון <b>" + dirName(bearing) + "</b> (" + Math.round(bearing) + "° מהצפון).";
    setTimeout(function () { if (ov && !gotCompass) noCompass(); }, 2500);
    draw();
  }
  function noCompass() {
    $("kvst").textContent = "אין מצפן במכשיר הזה";
    $("kvinfo").innerHTML += "<br>החץ מראה את הכיוון כשהצפון למעלה (כמו במפה). בטלפון החץ מסתובב לבד לפי הכיוון שאתם עומדים." +
      "<br>טיפ: בצהריים השמש נמצאת בדרום, בבוקר במזרח ובערב במערב." + (bearing > 160 && bearing < 190 ? " מכאן ירושלים כמעט בדיוק לכיוון השמש של הצהריים." : "");
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") {
      var b = el("button", "kvgo", "🧭 להפעיל את המצפן"); b.onclick = function () { startCompass(); b.remove(); }; $("kvbtns").appendChild(b);
    }
    draw();
  }

  function startCompass() {
    if (!window.DeviceOrientationEvent) return;
    var go = function () {
      if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", onAbs, true);
      window.addEventListener("deviceorientation", onOri, true);
    };
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission().then(function (s) { if (s === "granted") go(); }).catch(function () {});
    } else go();
  }
  function screenAngle() { try { return (screen.orientation && screen.orientation.angle) || window.orientation || 0; } catch (e) { return 0; } }
  function feed(mag) {                   // magnetic heading of the top of the phone, degrees clockwise from north
    var h = (mag + DECL + screenAngle() + 720) % 360;
    if (heading == null) heading = h;
    else { var d = ((h - heading + 540) % 360) - 180; heading = (heading + d * 0.25 + 360) % 360; }   // smooth
    gotCompass = true;
    var now = Date.now(); if (now - lastT > 40) { lastT = now; draw(); }
  }
  function onOri(e) {
    if (e.webkitCompassHeading != null && !isNaN(e.webkitCompassHeading)) { feed(e.webkitCompassHeading); return; }   // iPhone
    if (e.absolute && e.alpha != null && !("ondeviceorientationabsolute" in window)) feed(360 - e.alpha);
  }
  function onAbs(e) { if (e.alpha != null) feed(360 - e.alpha); }

  function draw() {
    if (!ov || bearing == null) return;
    var hd = gotCompass && heading != null ? heading : 0;
    $("kvring").style.transform = "rotate(" + (-hd) + "deg)";
    var rel = (bearing - hd + 360) % 360;
    $("kvarrow").style.transform = "rotate(" + rel + "deg)"; $("kvarrow").classList.add("on");
    if (!gotCompass) return;
    var off = rel > 180 ? rel - 360 : rel, st = $("kvst"), ok = Math.abs(off) <= 8;
    ov.classList.toggle("aligned", ok);
    st.className = "kvst" + (ok ? " ok" : "");
    if (ok) { st.textContent = "✓ אתם עומדים לכיוון ירושלים"; if (!alignedOnce) { alignedOnce = true; try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} } }
    else { alignedOnce = Math.abs(off) <= 15 ? alignedOnce : false; st.textContent = (off > 0 ? "↪ להסתובב ימינה " : "↩ להסתובב שמאלה ") + Math.round(Math.abs(off)) + "°"; }
  }

  function init() {
    var s = el("style"); s.textContent = css; document.head.appendChild(s);
    var b = el("button", "kvbtn"); b.type = "button"; b.id = "kivunbtn";
    b.innerHTML = "🧭 לאן מתפללים? מצפן לכיוון ירושלים";
    b.onclick = open;
    var anchor = document.querySelector(".tools") || document.querySelector(".wrap");
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor); else document.body.insertBefore(b, document.body.firstChild);
    if (/[#&]kivun\b/.test(location.hash)) setTimeout(open, 300);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
