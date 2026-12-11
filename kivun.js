// "🧭 לאן מתפללים?" – a compass to Jerusalem on kol-toda.co.il/ata-tfilot/ (user's request 11.12.2026).
// Location from the browser (not saved, not sent) → bearing to the Temple site; the phone's compass turns the arrow.
// Halacha: Brachot 30a, Shulchan Aruch OC 94:1 – in Eretz Yisrael one faces Jerusalem, and in Jerusalem the Mikdash.
(function () {
  "use strict";
  var MIKDASH = { lat: 31.77805, lon: 35.23540 };            // Even HaShetiya (Kodesh HaKodashim)
  var ATA = { lat: 32.8065, lon: 35.1055 };                  // fallback: the middle of Kiryat Ata
  var DECL = 5;                                                // magnetic declination in Israel (~5° east, 2026)
  // a page of its own (kol-toda.co.il/kivun/, 11.12.2026): <div id="kivun-app"> – the compass sits in the page, for anyone anywhere
  var APP = null, CITIES = [["ירושלים",31.7784,35.2066],["תל אביב",32.0853,34.7818],["חיפה",32.794,34.9896],["קרית אתא",32.8065,35.1055],["בני ברק",32.0849,34.8352],
    ["בית שמש",31.747,34.9881],["מודיעין עילית",31.9333,35.0417],["ביתר עילית",31.6969,35.1153],["אלעד",32.0522,34.9519],["אשדוד",31.8014,34.6435],["אשקלון",31.6688,34.5743],
    ["באר שבע",31.252,34.7915],["נתניה",32.3215,34.8532],["פתח תקווה",32.0871,34.8875],["רחובות",31.8928,34.8113],["ראשון לציון",31.973,34.7925],["חולון",32.0158,34.7874],
    ["רמת גן",32.0684,34.8248],["הרצליה",32.1663,34.8433],["כפר סבא",32.1782,34.9076],["רעננה",32.1848,34.8713],["חדרה",32.434,34.9196],["טבריה",32.794,35.53],["צפת",32.9646,35.496],
    ["כרמיאל",32.919,35.295],["נהריה",33.0089,35.0981],["עכו",32.9281,35.082],["עפולה",32.6078,35.2897],["נוף הגליל",32.708,35.326],["קרית שמונה",33.2073,35.5697],["קרית גת",31.61,34.7642],
    ["אילת",29.5577,34.9519],["דימונה",31.07,35.033],["ערד",31.2589,35.2128],["אופקים",31.314,34.6203],["נתיבות",31.421,34.588],["שדרות",31.525,34.596],["קרית מלאכי",31.731,34.746],
    ["יבנה",31.878,34.739],["מודיעין",31.898,35.0104],["אריאל",32.105,35.189],["מעלה אדומים",31.777,35.298],["עמנואל",32.16,35.135],["קרית ארבע",31.53,35.118],["קרית יערים",31.803,35.1],
    ["רכסים",32.748,35.098],["קרית ביאליק",32.837,35.088],["קרית מוצקין",32.837,35.077],["קרית ים",32.849,35.069],["נשר",32.77,35.042],["יקנעם",32.659,35.11],["זכרון יעקב",32.571,34.954]];
  var anyEvt = false, nullAlpha = false, sunMode = false, sunAz = null, map = null, mapLine = null, mapMe = null;
  var HOW = "מחזיקים את הטלפון שטוח, החלק העליון קדימה (▼ = לאן אתם פונים)";
  var here = null, bearing = null, heading = null, gotCompass = false, alignedOnce = false, ov = null, lastT = 0;

  var css = "" +
    ".kvbtn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;font:inherit;font-weight:800;font-size:17px;border:0;border-radius:16px;padding:12px 16px;margin:0 0 14px;background:linear-gradient(135deg,#1e3a8a,#6b47a6);color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(40,40,120,.22)}" +
    ".kvov{position:fixed;inset:0;z-index:9999;background:linear-gradient(160deg,#0f1b4d,#3b2a6e);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:18px 16px 24px;overflow-y:auto;text-align:center;font-family:Heebo,Arial,sans-serif}" +
    ".kvov h2{margin:6px 0 2px;font-family:'Frank Ruhl Libre',serif;font-size:28px}" +
    ".kvov .kvsub{opacity:.85;font-size:15px;margin:0 0 10px;max-width:420px}" +
    ".kvx{position:absolute;top:12px;left:12px;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:22px;width:44px;height:44px;border-radius:50%;cursor:pointer}" +
    ".kvdial{position:relative;width:min(70vw,300px);height:min(70vw,300px);margin:50px auto 50px}" +
    ".kvring{position:absolute;inset:0;border-radius:50%;border:3px solid rgba(255,255,255,.35);background:radial-gradient(circle,#24357a 0%,#16225a 70%);transition:transform .15s linear}" +
    ".kvring span{position:absolute;left:50%;top:50%;font-weight:800;font-size:18px;width:30px;margin-left:-15px;margin-top:-13px}" +
    ".kvarrow{position:absolute;inset:0;transition:transform .15s linear;opacity:0}.kvarrow.on{opacity:1}" +
    ".kvarrow .a{position:absolute;left:50%;top:7%;width:0;height:0;margin-left:-26px;border-left:26px solid transparent;border-right:26px solid transparent;border-bottom:62px solid #F5C842;filter:drop-shadow(0 3px 6px rgba(0,0,0,.4))}" +
    ".kvarrow .s{position:absolute;left:50%;top:calc(7% + 58px);width:12px;margin-left:-6px;height:30%;background:#F5C842;border-radius:0 0 6px 6px}" +
    ".kvarrow .lbl{position:absolute;left:50%;width:90px;margin-left:-45px;top:-44px;line-height:24px;font-weight:800;font-size:16px;color:#FFE38A}" +
    ".kvhow{font-size:14px;opacity:.85;margin:2px 0 4px}" +
    ".kvme{position:absolute;left:50%;top:-14px;margin-left:-11px;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-top:16px solid #fff}" +
    ".kvc{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:#fff}" +
    ".kvst{font-size:21px;font-weight:800;min-height:32px;margin:4px 0}" +
    ".kvst.ok{color:#7CF29C}" +
    ".kvinfo{font-size:15px;opacity:.92;max-width:430px;line-height:1.7}" +
    ".kvgo{font:inherit;font-weight:800;font-size:17px;border:0;border-radius:999px;padding:11px 22px;margin:10px 4px 0;background:#F5C842;color:#1c2340;cursor:pointer}" +
    ".kvnote{font-size:13px;opacity:.75;max-width:430px;margin-top:14px;line-height:1.6}" +
    ".kvov.kvin{position:relative;inset:auto;z-index:auto;border-radius:22px;min-height:0;padding-top:10px;box-shadow:0 8px 30px rgba(20,20,80,.3)}" +
    ".kvcity{margin-top:10px;font-size:14.5px}.kvcity select{font:inherit;font-size:15px;padding:6px 8px;border-radius:10px;border:0;margin-inline-start:6px;max-width:60vw}" +
    ".kvmapwrap{width:100%;max-width:520px;margin:14px auto 0}.kvmaph{font-weight:800;font-size:17px;margin:0 0 4px}.kvmapt{font-size:14px;opacity:.9;margin:0 0 8px;line-height:1.6}" +
    "#kvmap{width:100%;height:340px;border-radius:16px;overflow:hidden;border:2px solid #F5C842;background:#24357a;direction:ltr}" +
    ".kvsunline{background:rgba(245,200,66,.15);border:1px solid rgba(245,200,66,.5);border-radius:14px;padding:10px 12px;margin:10px auto 0;max-width:440px;font-size:15.5px;line-height:1.7}" +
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
    if (APP) ov.className = "kvov kvin";
    ov.innerHTML = (APP ? '' : '<button class="kvx" id="kvx" aria-label="סגירה">✕</button>') +
      '<h2>🧭 לאן מתפללים?</h2><p class="kvsub">"והתפללו אליך דרך ארצם... והעיר אשר בחרת" – מתפללים לכיוון ירושלים והמקדש</p>' +
      '<div class="kvdial"><div class="kvring" id="kvring"></div>' +
      '<div class="kvarrow" id="kvarrow"><div class="lbl" id="kvlbl">ירושלים</div><div class="a"></div><div class="s"></div></div><div class="kvme"></div><div class="kvc"></div></div>' +
      '<div class="kvhow" id="kvhow">' + HOW + '</div>' +
      '<div class="kvst" id="kvst">מאתר את המקום שלך…</div><div class="kvinfo" id="kvinfo"></div><div id="kvsunbox"></div><div id="kvbtns"></div><div id="kvmapbox"></div>' +
      '<div class="kvcity">📍 לא מדויק? בחרו עיר:<select id="kvsel"><option value="">— העיר שלי —</option></select></div>' +
      '<div class="kvnote">המיקום לא נשמר ולא נשלח לשום מקום. מצפן של טלפון יכול לטעות ליד מתכת, מגנטים או רמקול – אם החץ קופץ, הזיזו את הטלפון באוויר בצורת 8 כמה פעמים. ' +
      'בבית הכנסת עומדים כמו הציבור, לכיוון ארון הקודש. (ברכות ל ע"א; שולחן ערוך אורח חיים צד, א)</div>';
    if (APP) { APP.innerHTML = ""; APP.appendChild(ov); } else document.body.appendChild(ov);
    var sel = $("kvsel");
    CITIES.slice().sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (c) { var o = el("option", null, c[0]); o.value = c[1] + "," + c[2]; sel.appendChild(o); });
    sel.onchange = function () { if (!sel.value) return; var v = sel.value.split(","); setHere({ lat: +v[0], lon: +v[1], name: sel.options[sel.selectedIndex].text }, false); };
    // letters around the ring
    var ring = $("kvring"); ring.innerHTML = "";
    [["צ", 0], ["מז", 90], ["ד", 180], ["מע", 270]].forEach(function (p) {
      var s = el("span", null, p[0]), ang = rad(p[1]), R = 0.42;
      s.style.left = (50 + Math.sin(ang) * R * 100) + "%"; s.style.top = (50 - Math.cos(ang) * R * 100) + "%";
      if (p[0] === "צ") { s.style.color = "#ff8a8a"; }
      ring.appendChild(s);
    });
    for (var d = 0; d < 360; d += 30) { if (d % 90 === 0) continue; var t = el("span", null, "·"); var a = rad(d); t.style.left = (50 + Math.sin(a) * 42) + "%"; t.style.top = (50 - Math.cos(a) * 42) + "%"; t.style.opacity = ".6"; ring.appendChild(t); }
    if (!APP) { $("kvx").onclick = close; document.addEventListener("keydown", esc); }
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
    alignedOnce = false; gotCompass = false; heading = null; noCompassShown = false; anyEvt = false; nullAlpha = false; sunMode = false; sunAz = null; map = null;
    build(); if (!APP) document.body.style.overflow = "hidden";
    startCompass();                     // must start inside the click (iPhone asks for permission)
    var fb = function () { if (APP) askCity(); else setHere(ATA, true); };
    if (!navigator.geolocation) { fb(); return; }
    navigator.geolocation.getCurrentPosition(function (p) { setHere({ lat: p.coords.latitude, lon: p.coords.longitude }, false); },
      fb, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
  }
  function askCity() {
    if (!ov) return;
    $("kvst").textContent = "לא קיבלתי מיקום";
    $("kvinfo").innerHTML = "בחרו למטה את העיר שלכם, או אשרו לדפדפן לבדוק מיקום ונסו שוב.";
    try { $("kvsel").focus(); } catch (e) {}
  }
  function setHere(pos, fallback) {
    if (!ov) return;
    here = pos; bearing = bear(here, MIKDASH);
    var d = km(here, MIKDASH), info = $("kvinfo");
    var inJlm = d < 12, abroad = d > 470;
    if ($("kvst").textContent === "לא קיבלתי מיקום" || $("kvst").textContent.indexOf("מאתר") === 0) $("kvst").textContent = "";
    info.innerHTML = (fallback ? "לא קיבלתי מיקום, אז חישבתי לפי מרכז קרית אתא.<br>" : "") + (pos.name ? "לפי מרכז " + pos.name + ". " : "") +
      (inJlm ? "אתם בירושלים – מתפללים לכיוון המקדש (הר הבית), " : abroad ? "אתם בחוץ לארץ – מתפללים לכיוון ארץ ישראל, ירושלים והמקדש. המרחק " + Math.round(d).toLocaleString("he-IL") + " ק\"מ, " : "ירושלים במרחק " + Math.round(d) + " ק\"מ, ") +
      "לכיוון <b>" + dirName(bearing) + "</b> (" + Math.round(bearing) + "° מהצפון).";
    if (!noCompassShown) setTimeout(function () { if (ov && !gotCompass && !noCompassShown) noCompass(); }, 4000);
    else if (!gotCompass) { sunHelp(); showMap(); }
    draw();
  }
  var noCompassShown = false;
  function noCompass() {
    noCompassShown = true;
    var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent), inApp = /WhatsApp|FBAN|FBAV|Instagram|Telegram|; wv\)/i.test(navigator.userAgent);
    $("kvst").textContent = "המצפן של הטלפון לא עונה";
    var why = !mobile ? "במחשב אין מצפן – פתחו את הדף בטלפון." :
      nullAlpha ? "נראה שבטלפון הזה אין חיישן מצפן (יש טלפונים פשוטים בלי מגנטומטר)." :
      inApp ? "הדף נפתח בתוך אפליקציה (וואטסאפ וכדומה). פתחו אותו בכרום: ⋮ למעלה ← \"פתיחה בכרום\"." :
      /Android/i.test(navigator.userAgent) ? "בכרום: ⋮ ← הגדרות ← הגדרות אתרים ← <b>חיישני תנועה</b> ← לאפשר. אחר כך לרענן את הדף." :
      "באייפון צריך לאשר \"תנועה וכיוון\" – לחצו על הכפתור למטה.";
    $("kvinfo").innerHTML += "<br><b>למה?</b> " + why +
      "<br>אבל אפשר למצוא את הכיוון גם בלי מצפן – לפי השמש או לפי המפה שלמטה.";
    sunHelp(); showMap();
    if (mobile) {
      var b = el("button", "kvgo", "🧭 לנסות שוב את המצפן");
      b.onclick = function () { b.remove(); noCompassShown = false; $("kvst").textContent = "בודק את המצפן…"; startCompass(); setTimeout(function () { if (ov && !gotCompass && !noCompassShown) noCompass(); }, 4000); };
      $("kvbtns").appendChild(b);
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
    anyEvt = true;
    if (e.webkitCompassHeading != null && !isNaN(e.webkitCompassHeading)) { feed(e.webkitCompassHeading); return; }   // iPhone
    if (e.alpha == null) nullAlpha = true;
    if (e.absolute && e.alpha != null && !("ondeviceorientationabsolute" in window)) feed(360 - e.alpha);
  }
  function onAbs(e) { anyEvt = true; if (e.alpha != null) feed(360 - e.alpha); else nullAlpha = true; }

  // ---- without a compass (a computer, or a phone without a sensor): by the sun, and on a map (user's request 11.12.2026) ----
  function sunPos(date, lat, lon) {      // azimuth (from north, clockwise) and altitude of the sun, degrees
    var d = date.getTime() / 864e5 + 2440587.5 - 2451545.0;
    var g = rad(357.529 + 0.98560028 * d), q = 280.459 + 0.98564736 * d;
    var L = rad(q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)), e = rad(23.439 - 0.00000036 * d);
    var ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
    var gmst = (18.697374558 + 24.06570982441908 * d) % 24;
    var H = rad(gmst * 15 + lon) - ra, la = rad(lat);
    var alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H));
    var az = Math.atan2(-Math.sin(H) * Math.cos(dec), Math.sin(dec) * Math.cos(la) - Math.cos(dec) * Math.sin(la) * Math.cos(H));
    return { az: (az * 180 / Math.PI + 360) % 360, alt: alt * 180 / Math.PI };
  }
  function clockWord(off) {              // the turn as a clock hand: 0 = straight ahead (12)
    var h = Math.round(((off + 360) % 360) / 30) % 12; return h === 0 ? 12 : h;
  }
  function sunHelp() {
    var box = $("kvsunbox"); if (!box || !here || bearing == null) return;
    var sp = sunPos(new Date(), here.lat, here.lon);
    if (sp.alt < 3) {
      sunMode = false; $("kvhow").textContent = "החץ מראה את הכיוון כשהצפון למעלה, כמו במפה";
      box.innerHTML = '<div class="kvsunline">🌙 השמש כבר לא בשמים, אז אי אפשר להיעזר בה עכשיו. השתמשו במפה שלמטה.</div>';
      return;
    }
    sunMode = true; sunAz = sp.az;
    var off = ((bearing - sp.az + 540) % 360) - 180, a = Math.abs(off), side = off > 0 ? "ימינה" : "שמאלה", txt;
    if (a <= 10) txt = "עמדו עם הפנים אל השמש – זה הכיוון לירושלים.";
    else if (a >= 170) txt = "עמדו עם הגב אל השמש – זה הכיוון לירושלים.";
    else txt = "עמדו עם הפנים אל השמש, ואז הסתובבו <b>" + side + " " + Math.round(a) + "°</b>" +
      (a > 75 && a < 105 ? " – רבע סיבוב, כך שהשמש תהיה בצד " + (off > 0 ? "שמאל" : "ימין") + " שלכם." : " – לכיוון שבו נמצאת השעה <b>" + clockWord(off) + "</b> בשעון, כשהשמש על 12.");
    $("kvhow").textContent = "☀️ העיגול מסובב כאילו אתם עומדים מול השמש (▼ = השמש)";
    box.innerHTML = '<div class="kvsunline">☀️ <b>לפי השמש:</b> ' + txt +
      '<br><small>אם השמש לא נראית, היעזרו בחלון שהיא נכנסת ממנו (פס האור על הרצפה מצביע הפוך מהשמש). החישוב לפי השעה עכשיו – הוא משתנה במשך היום.</small></div>';
  }
  function showMap() {
    var box = $("kvmapbox"); if (!box || !here) return;
    if (!box.firstChild) box.innerHTML = '<div class="kvmapwrap"><div class="kvmaph">🗺️ לפי המפה</div>' +
      '<div class="kvmapt">הקו הזהוב יוצא מהמקום שלכם לכיוון ירושלים. מצאו במפה את הבית שלכם ובדקו לאיזה קיר, חלון או רחוב הקו פונה. ' +
      '<b>הנקודה לא על הבית?</b> לחצו במפה על המקום שבו אתם עומדים.</div><div id="kvmap"></div></div>';
    loadLeaflet(function () {
      if (!ov || !$("kvmap")) return;
      var L = window.L;
      if (!map) {
        map = L.map("kvmap", { zoomControl: true, attributionControl: true });
        var sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Esri" });
        var osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" });
        sat.addTo(map); L.control.layers({ "לוויין": sat, "מפה": osm }, null, { position: "topleft" }).addTo(map);
        map.on("click", function (e) { setHere({ lat: e.latlng.lat, lon: e.latlng.lng, name: null }, false); });
      }
      if (mapLine) map.removeLayer(mapLine); if (mapMe) map.removeLayer(mapMe);
      var far = km(here, MIKDASH) < 0.05 ? here : MIKDASH;
      mapLine = L.polyline([[here.lat, here.lon], [far.lat, far.lon]], { color: "#F5C842", weight: 6, opacity: .95 }).addTo(map);
      mapMe = L.circleMarker([here.lat, here.lon], { radius: 9, color: "#fff", weight: 3, fillColor: "#1e3a8a", fillOpacity: 1 }).addTo(map)
        .bindTooltip("אתם כאן", { permanent: true, direction: "top", offset: [0, -8] });
      map.setView([here.lat, here.lon], here.name ? 14 : 18);
      setTimeout(function () { map && map.invalidateSize(); }, 200);
    });
  }
  var leafletState = 0, leafletWait = [];
  function loadLeaflet(cb) {
    if (window.L && window.L.map) return cb();
    leafletWait.push(cb); if (leafletState) return; leafletState = 1;
    var c = document.createElement("link"); c.rel = "stylesheet"; c.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"; document.head.appendChild(c);
    var j = document.createElement("script"); j.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
    j.onload = function () { var w = leafletWait; leafletWait = []; w.forEach(function (f) { f(); }); };
    j.onerror = function () { leafletState = 0; var b = $("kvmapbox"); if (b) b.innerHTML = '<div class="kvsunline">לא הצלחתי לטעון את המפה.</div>'; };
    document.head.appendChild(j);
  }

  function draw() {
    if (!ov || bearing == null) return;
    if (gotCompass && sunMode) { sunMode = false; $("kvhow").textContent = HOW; }
    var hd = gotCompass && heading != null ? heading : sunMode ? sunAz : 0;
    $("kvring").style.transform = "rotate(" + (-hd) + "deg)";
    var sp = $("kvring").getElementsByTagName("span"); for (var i = 0; i < sp.length; i++) sp[i].style.transform = "rotate(" + hd + "deg)";   // letters stay upright
    var rel = (bearing - hd + 360) % 360;
    $("kvarrow").style.transform = "rotate(" + rel + "deg)"; $("kvarrow").classList.add("on");
    $("kvlbl").style.transform = "rotate(" + (-rel) + "deg)";   // keep the word upright, outside the dial
    var off = rel > 180 ? rel - 360 : rel, st = $("kvst"), ok = Math.abs(off) <= 8;
    if (!gotCompass) {
      if (sunMode) { st.className = "kvst"; st.textContent = Math.abs(off) <= 10 ? "☀️ ירושלים כמעט בדיוק לכיוון השמש" : Math.abs(off) >= 170 ? "☀️ ירושלים כמעט בדיוק מאחורי השמש" : "☀️ מול השמש, ואז " + (off > 0 ? "ימינה " : "שמאלה ") + Math.round(Math.abs(off)) + "°"; }
      return;
    }
    ov.classList.toggle("aligned", ok);
    st.className = "kvst" + (ok ? " ok" : "");
    if (ok) { st.textContent = "✓ אתם עומדים לכיוון ירושלים"; if (!alignedOnce) { alignedOnce = true; try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} } }
    else { alignedOnce = Math.abs(off) <= 15 ? alignedOnce : false; st.textContent = (off > 0 ? "↪ להסתובב ימינה " : "↩ להסתובב שמאלה ") + Math.round(Math.abs(off)) + "°"; }
  }

  function init() {
    var s = el("style"); s.textContent = css; document.head.appendChild(s);
    APP = document.getElementById("kivun-app");
    if (APP) { var st = document.getElementById("kvstart"); if (st) st.onclick = open; return; }
    var b = el("button", "kvbtn"); b.type = "button"; b.id = "kivunbtn";
    b.innerHTML = "🧭 לאן מתפללים? מצפן לכיוון ירושלים";
    b.onclick = open;
    var anchor = document.querySelector(".tools") || document.querySelector(".wrap");
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor); else document.body.insertBefore(b, document.body.firstChild);
    if (/[#&]kivun\b/.test(location.hash)) setTimeout(open, 300);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
