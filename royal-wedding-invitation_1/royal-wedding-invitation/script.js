(function () {
  "use strict";
  var C = window.WEDDING || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Fill configurable text ---------- */
  ["vName", "vName2"].forEach(function (id) { var e = document.getElementById(id); if (e && C.venueName) e.textContent = C.venueName; });
  ["vPlace", "vPlace2"].forEach(function (id) { var e = document.getElementById(id); if (e && C.venuePlace) e.textContent = C.venuePlace; });
  var mapBtn = $("#mapBtn"); if (mapBtn) mapBtn.href = C.mapsUrl || "#";
  var mapIcon = $("#mapIcon"); if (mapIcon) mapIcon.href = C.mapsUrl || "#";
  var cTime = $("#cTime"); if (cTime && C.timeText) { cTime.textContent = C.timeText; cTime.hidden = false; }
  var MONTHS = ["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"];
  $("#dDay").textContent = C.day || 18;
  $("#dMon").textContent = MONTHS[(C.month || 7) - 1];

  /* ---------- Reveal on scroll ---------- */
  $$(".rv").forEach(function (el) { el.style.setProperty("--i", el.getAttribute("data-d") || 0); });
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
  }, { threshold: 0.25 }) : null;
  function watchReveals() { $$(".rv").forEach(function (el) { io ? io.observe(el) : el.classList.add("on"); }); }

  /* curtain page */
  var curtainPage = $("#s-curtain");
  var heroArt = $("#heroArt");
  if (C.heroImg && heroArt) { heroArt.style.backgroundImage = 'url("' + C.heroImg + '")'; curtainPage.classList.add("has-hero"); }
  else { var hr = $("#hero"); if (hr) hr.remove(); }
  function watchCurtain() {
    if (!("IntersectionObserver" in window)) { curtainPage.classList.add("open"); return; }
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio > 0.45) {
          setTimeout(function () { curtainPage.classList.add("open"); }, curtainPage.classList.contains("has-hero") ? 1200 : 350);
          co.disconnect();
        }
      });
    }, { threshold: [0.45, 0.6] });
    co.observe(curtainPage);
  }

  /* ---------- Countdown (year configurable) ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function target(year, tm) {
    var t = (tm || C.time || "00:00").split(":");
    return new Date(year + "-" + pad(C.month || 7) + "-" + pad(C.day || 18) + "T" + pad(+t[0]) + ":" + pad(+t[1] || 0) + ":00" + (C.utcOffset || "+05:30"));
  }
  var now0 = new Date();
  var year = C.year || now0.getUTCFullYear();
  var dayEnd = function (y) { return target(y, "00:00").getTime() + 24 * 3600 * 1000; };
  if (!C.year && now0.getTime() > dayEnd(year)) year += 1;
  var T = target(year);
  $("#dYear").textContent = year;
  function tick() {
    var diff = T.getTime() - Date.now();
    var msg = $("#countMsg");
    if (diff <= 0) {
      ["cD", "cH", "cM", "cS"].forEach(function (id) { document.getElementById(id).textContent = "00"; });
      msg.textContent = Date.now() < dayEnd(year) ? "Today is the day. Alhamdulillah!" : "Alhamdulillah, thank you for your prayers.";
      return;
    }
    var s = Math.floor(diff / 1000);
    $("#cD").textContent = pad(Math.floor(s / 86400));
    $("#cH").textContent = pad(Math.floor(s % 86400 / 3600));
    $("#cM").textContent = pad(Math.floor(s % 3600 / 60));
    $("#cS").textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Gold dust particles ---------- */
  var cv = $("#dust"), cx = cv.getContext("2d"), W, H, DPR, parts = [];
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * DPR; H = cv.height = innerHeight * DPR;
  }
  size(); addEventListener("resize", size);
  var AMBIENT = reduce ? 0 : (innerWidth < 600 ? 28 : 55);
  function mk(x, y, burst) {
    var a = Math.random() * Math.PI * 2, sp = burst ? (2 + Math.random() * 7) * DPR : 0;
    return { x: x, y: y, vx: burst ? Math.cos(a) * sp : (Math.random() - .5) * .25 * DPR,
      vy: burst ? Math.sin(a) * sp - 2 * DPR : -(.15 + Math.random() * .5) * DPR,
      r: (burst ? 1 + Math.random() * 2.6 : .6 + Math.random() * 1.8) * DPR,
      life: burst ? 1 : Math.random(), decay: burst ? .008 + Math.random() * .014 : 0,
      tw: Math.random() * 6, burst: burst };
  }
  for (var i = 0; i < AMBIENT; i++) parts.push(mk(Math.random() * W, Math.random() * H, false));
  function burst(x, y, n) { if (reduce) n = 12; for (var i = 0; i < n; i++) parts.push(mk(x * DPR, y * DPR, true)); }
  var visible = true;
  document.addEventListener("visibilitychange", function () { visible = !document.hidden; if (visible) loop(); });
  function loop() {
    if (!visible) return;
    cx.clearRect(0, 0, W, H);
    cx.globalCompositeOperation = "lighter";
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.burst) { p.vy += .09 * DPR; p.vx *= .985; p.life -= p.decay; if (p.life <= 0) { parts.splice(i, 1); continue; } }
      else { p.tw += .03; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; } }
      var a = p.burst ? p.life : .25 + .35 * Math.abs(Math.sin(p.tw));
      var g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, "rgba(255,236,170," + a + ")"); g.addColorStop(1, "rgba(232,190,90,0)");
      cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r * 4, 0, 6.283); cx.fill();
    }
    requestAnimationFrame(loop);
  }
  loop();

  /* ---------- Music ---------- */
  var bgm = $("#bgm"), mBtn = $("#musicBtn"), playing = false, synth = null;
  function setUI(on) {
    playing = on; mBtn.classList.toggle("playing", on);
    mBtn.setAttribute("aria-pressed", on); mBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
  }
  /* Built-in soft instrumental: warm pads + gentle plucked notes (WebAudio, no files needed) */
  function Synth() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ctx = new AC(), master = ctx.createGain(); master.gain.value = 0;
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800;
    var len = ctx.sampleRate * 2.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    var rev = ctx.createConvolver(); rev.buffer = ir; var wet = ctx.createGain(); wet.gain.value = .55;
    master.connect(lp); lp.connect(ctx.destination); lp.connect(rev); rev.connect(wet); wet.connect(ctx.destination);
    var f = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
    var chords = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 60, 65, 69], [48, 55, 60, 64]];  // Dm Bb F C
    var scale = [62, 65, 67, 69, 72, 74, 77, 79];
    var beat = .8, step = 0, nextT = 0, timer = null;
    function pad(n, t, dur) {
      [0, 4].forEach(function (det) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "triangle"; o.frequency.value = f(n); o.detune.value = det - 2;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + 1.8);
        g.gain.linearRampToValueAtTime(.05, t + dur - 1.2); g.gain.linearRampToValueAtTime(0, t + dur + 1.5);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 1.6);
      });
    }
    function pluck(n, t) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine"; o.frequency.value = f(n);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + 2.2);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 2.3);
    }
    function schedule() {
      while (nextT < ctx.currentTime + 1.2) {
        if (step % 8 === 0) { var ch = chords[(step / 8) % 4]; ch.forEach(function (n) { pad(n, nextT, beat * 8); }); }
        if (step % 2 === 0 || Math.random() > .55) {
          var ch2 = chords[Math.floor(step / 8) % 4], pool = ch2.map(function (n) { return n + 12; }).concat(scale);
          if (Math.random() > .2) pluck(pool[Math.floor(Math.random() * pool.length)], nextT);
        }
        nextT += beat; step++;
      }
    }
    return {
      start: function () { ctx.resume(); nextT = ctx.currentTime + .1; schedule(); timer = setInterval(schedule, 300);
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(.8, ctx.currentTime + 2.5); },
      stop: function () { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + .6);
        clearInterval(timer); setTimeout(function () { ctx.suspend(); }, 700); }
    };
  }
  function musicOn() {
    if (C.musicSrc) {
      if (!bgm.src) bgm.src = C.musicSrc;
      bgm.volume = 0; var p = bgm.play(); if (p && p.catch) p.catch(function () { setUI(false); });
      var v = 0, iv = setInterval(function () { v = Math.min(v + .05, .7); bgm.volume = v; if (v >= .7) clearInterval(iv); }, 150);
    } else { if (!synth) synth = Synth(); if (synth) synth.start(); }
    setUI(true);
  }
  function musicOff() { if (C.musicSrc) bgm.pause(); else if (synth) synth.stop(); setUI(false); }
  mBtn.addEventListener("click", function () { playing ? musicOff() : musicOn(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && playing) { musicOff(); mBtn.dataset.auto = "1"; } else if (!document.hidden && mBtn.dataset.auto) { delete mBtn.dataset.auto; musicOn(); } });

  /* ---------- Envelope opening ---------- */
  var envelope = $("#envelope"), seal = $("#seal"), stage = $("#stage"), flash = $("#flash"), opened = false;
  function openInvite() {
    if (opened) return; opened = true;
    var r = seal.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 60);
    $(".env-scene").classList.add("go");
    envelope.classList.add("opened");
    musicOn();                                   // user just tapped, so sound is allowed
    setTimeout(function () { envelope.classList.add("flap-back"); }, 520);
    setTimeout(function () { envelope.classList.add("rise"); burst(innerWidth / 2, innerHeight / 2, 40); }, 850);
    setTimeout(function () { envelope.classList.add("finish"); flash.classList.add("on"); }, 2500);
    setTimeout(function () {
      stage.classList.add("leave"); document.body.classList.remove("locked"); document.body.classList.add("ready");
      window.scrollTo(0, 0); watchReveals(); watchCurtain();
      flash.classList.remove("on");
      burst(innerWidth / 2, innerHeight * .4, 70);
    }, 3300);
    setTimeout(function () { stage.style.display = "none"; }, 4600);
  }
  seal.addEventListener("click", function (e) { e.stopPropagation(); openInvite(); });
  envelope.addEventListener("click", openInvite);
  $("#tapHint").addEventListener("click", openInvite);

  /* ---------- Menu ---------- */
  var menu = $("#menu"), mb = $("#menuBtn");
  function toggleMenu(open) {
    menu.classList.toggle("open", open); mb.setAttribute("aria-expanded", open); menu.setAttribute("aria-hidden", !open);
  }
  mb.addEventListener("click", function () { toggleMenu(!menu.classList.contains("open")); });
  $$("a", menu).forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault(); toggleMenu(false);
      var t = document.querySelector(a.getAttribute("href"));
      if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") toggleMenu(false); });

  /* ---------- Add to calendar (all-day .ics, no time assumed) ---------- */
  var calBtn = $("#calBtn");
  if (calBtn) calBtn.addEventListener("click", function () {
    var z = function (d) { return d.toISOString().replace(/[-:]|\.\d{3}/g, ""); };
    var ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Wedding Invitation//EN","BEGIN:VEVENT",
      "UID:wedding-" + z(T) + "@invitation","DTSTAMP:" + z(new Date()),"DTSTART:" + z(T),
      "SUMMARY:Wedding of Muhammed Thasleem & Zuhda Rawiyya",
      "LOCATION:" + (C.venueName || "") + "\\, " + (C.venuePlace || ""),
      "DESCRIPTION:" + (C.timeText ? "Starts " + C.timeText + ". " : "") + (C.mapsUrl || ""),
      "END:VEVENT","END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "wedding-invitation.ics"; document.body.appendChild(a); a.click(); a.remove();
  });

  /* ---------- Film ---------- */
  var screen = $("#filmScreen"), scenesEl = $("#scenes");
  var mo = MONTHS[(C.month || 7) - 1], moT = mo.charAt(0) + mo.slice(1).toLowerCase();
  var venueLine = (C.venueName || "").toUpperCase() + '<br>' + (C.venuePlace || "").toUpperCase();
  var sceneData = [
    { bg: "curtain", h: '<div class="t1" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div><div class="t4">In the Name of Allah,<br>the Most Merciful,<br>the Most Compassionate</div>' },
    { bg: "curtain", h: '<div class="t5">SAVE<br>THE<br>DATE</div><div class="t2s">for the wedding of</div>' },
    { bg: "silk", cls: "cart", h: '<div class="t6">MUHAMMED THASLEEM HUDAIBI</div><div class="t4d">Son of Abdul Aziz &amp; Shahina</div><div class="t3d">with</div><div class="t6">ZUHDA RAWIYYA</div><div class="t4d">Daughter of Muhammed Safeer Mannani &amp; Jouhara</div>' },
    { bg: "silk", cls: "cart", h: '<div class="t2d">WEDDING DAY</div><div class="t7">' + (C.day || 18) + '</div><div class="t2d">' + mo + '</div><div class="t2d">' + year + '</div>' + (C.timeText ? '<div class="t4d">' + C.timeText + '</div>' : '') + '<div class="t8">' + venueLine + '</div>' },
    { bg: "curtain", h: '<div class="t4">May Allah bless you,<br>shower His blessings upon you,<br>and join you together in goodness.</div><div class="t3">With Love</div>' }
  ];
  if (C.videoSrc) {
    screen.innerHTML = '<video src="' + C.videoSrc + '" ' + (C.videoPoster ? 'poster="' + C.videoPoster + '" ' : '') + 'controls playsinline preload="metadata"></video>';
  } else {
    if (C.coupleImg) { var im = document.createElement("img"); im.className = "couple"; im.src = C.coupleImg; im.alt = ""; $(".fb-curtain", screen).appendChild(im); }
    sceneData.forEach(function (o) { var d = document.createElement("div"); d.className = "scene" + (o.cls ? " " + o.cls : ""); d.setAttribute("data-bg", o.bg); d.innerHTML = o.h; scenesEl.appendChild(d); });
    var sc = $$(".scene"), idx = -1, ft = null, bar = $("#filmBar"), DUR = 3800, started = 0;
    function show(i) { sc.forEach(function (s, k) { s.classList.toggle("show", k === i); }); if (i >= 0) screen.setAttribute("data-bg", sc[i].getAttribute("data-bg")); }
    function frame() { if (!screen.classList.contains("playing")) return; bar.style.width = Math.min(((Date.now() - started) / (DUR * sc.length)) * 100, 100) + "%"; requestAnimationFrame(frame); }
    function playFilm() {
      screen.classList.add("playing"); idx = -1; started = Date.now(); frame();
      (function next() { idx = (idx + 1) % sc.length; show(idx); if (idx === 0) started = Date.now(); ft = setTimeout(next, DUR); })();
      if (!playing) musicOn();
    }
    function stopFilm() { clearTimeout(ft); screen.classList.remove("playing"); show(-1); screen.setAttribute("data-bg", "curtain"); bar.style.width = "0"; }
    $("#filmPlay").addEventListener("click", playFilm);
    screen.addEventListener("click", function (e) { if (e.target.closest("#filmPlay")) return; if (screen.classList.contains("playing")) stopFilm(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting && screen.classList.contains("playing")) stopFilm(); }); }, { threshold: .1 }).observe($("#phone"));
  }
})();
