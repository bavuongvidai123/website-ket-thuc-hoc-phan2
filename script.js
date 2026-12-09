/* =====================================================
   Báo điện tử – JavaScript dùng chung cho cả 5 trang
   1. Chuyển trang bằng tấm màn trượt
   2. Menu trên điện thoại
   3. Thanh tiến trình cuộn
   4. Hiện dần khi cuộn tới
   5. Ngày hôm nay trên đầu trang
   6. Dải tin chạy
   7. Khung đọc bài (hộp thoại)
   8. Thời tiết thật (Open-Meteo): thanh nhỏ ở đầu trang và trang Thời tiết
   ===================================================== */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Chuyển trang mượt ---------- */
  var curtain = document.querySelector(".curtain");
  var came = false;
  try { came = sessionStorage.getItem("bao-nav") === "1"; sessionStorage.removeItem("bao-nav"); } catch (e) {}

  // Trang vừa mở sau khi bấm link: tấm màn đang phủ kín, cho nó trượt đi
  if (curtain && came && !reduce) {
    curtain.className = "curtain cover";
    void curtain.offsetWidth;
    requestAnimationFrame(function () { curtain.className = "curtain leave"; });
    setTimeout(function () { curtain.className = "curtain"; }, 1200);
  }
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && curtain) curtain.className = "curtain";
  });

  // Bấm link nội bộ: tấm màn phủ lên rồi mới chuyển trang
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a || !curtain) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || a.target === "_blank" || a.hasAttribute("download")) return;
    if (/^(mailto:|tel:|https?:)/i.test(href)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.href === location.href) { e.preventDefault(); return; }
    if (reduce) return;
    e.preventDefault();
    try { sessionStorage.setItem("bao-nav", "1"); } catch (err) {}
    curtain.className = "curtain enter";
    setTimeout(function () { location.href = a.href; }, 780);
  });

  /* ---------- 2. Menu trên điện thoại ---------- */
  var burger = document.querySelector(".burger");
  var menu = document.querySelector(".menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- 3. Thanh tiến trình cuộn ---------- */
  var bar = document.querySelector(".progress");
  function onScroll() {
    if (!bar) return;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 4. Hiện dần khi cuộn tới ---------- */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); }
      });
    }, { threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("show"); });
  }

  /* ---------- 5. Ngày hôm nay ---------- */
  var today = document.getElementById("today");
  if (today) {
    try {
      today.textContent = new Intl.DateTimeFormat("vi-VN", {
        weekday: "long", day: "numeric", month: "numeric", year: "numeric"
      }).format(new Date());
    } catch (e) { today.textContent = new Date().toLocaleDateString(); }
  }

  /* ---------- 6. Dải tin chạy: nhân đôi nội dung để chạy vòng liên tục ---------- */
  var track = document.querySelector(".ticker-track");
  if (track) {
    var copy = track.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("a").forEach(function (a) { a.tabIndex = -1; });
    while (copy.firstChild) track.appendChild(copy.firstChild);
  }

  /* ---------- 7. Khung đọc bài ---------- */
  var dlg = document.getElementById("reader");
  if (dlg) {
    var content = dlg.querySelector(".reader-content");

    var openStory = function (story) {
      content.innerHTML = "";

      var fig = story.querySelector("figure");
      if (fig) {
        var f = fig.cloneNode(true);
        var cap = f.querySelector("figcaption");
        if (cap) cap.style.display = "block";
        content.appendChild(f);
      }

      var h = document.createElement("h2");
      h.textContent = story.querySelector("h3").textContent;
      content.appendChild(h);

      var meta = story.querySelector(".meta");
      if (meta) content.appendChild(meta.cloneNode(true));

      var body = story.querySelector(".story-body");
      var wrap = document.createElement("div");
      wrap.className = "reader-body";
      if (body) wrap.innerHTML = body.innerHTML;
      content.appendChild(wrap);

      document.documentElement.style.overflow = "hidden";
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      dlg.scrollTop = 0;
    };

    document.addEventListener("click", function (e) {
      var story = e.target.closest(".story");
      if (story && !e.target.closest("a")) openStory(story);
    });

    // Đóng bằng nút X hoặc bấm ra ngoài khung
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest(".reader-close")) dlg.close();
    });
    dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
  }

  /* ---------- 8. Thời tiết thật từ Open-Meteo (miễn phí, không cần khóa) ---------- */
  var CITIES = [
    { name: "Hà Nội",     lat: 21.0285, lon: 105.8542 },
    { name: "Hải Phòng",  lat: 20.8449, lon: 106.6881 },
    { name: "Huế",        lat: 16.4637, lon: 107.5909 },
    { name: "Đà Nẵng",    lat: 16.0544, lon: 108.2022 },
    { name: "TP.HCM",     lat: 10.8231, lon: 106.6297 },
    { name: "Cần Thơ",    lat: 10.0452, lon: 105.7469 }
  ];

  // Mã thời tiết WMO -> chữ tiếng Việt + kiểu biểu tượng
  function describe(code) {
    if (code === 0) return { text: "Trời quang", kind: "sun" };
    if (code === 1) return { text: "Ít mây", kind: "sun" };
    if (code === 2) return { text: "Có mây", kind: "partly" };
    if (code === 3) return { text: "Nhiều mây", kind: "cloud" };
    if (code === 45 || code === 48) return { text: "Sương mù", kind: "fog" };
    if (code >= 51 && code <= 57) return { text: "Mưa phùn", kind: "drizzle" };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { text: "Mưa", kind: "rain" };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { text: "Tuyết", kind: "snow" };
    if (code >= 95) return { text: "Dông", kind: "storm" };
    return { text: "Không rõ", kind: "cloud" };
  }

  // Biểu tượng đơn sắc (SVG), vẽ bằng nét để hợp tông trắng đen
  var ICONS = {
    sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2L6 6M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8L6 18M18 6l1.8-1.8"/>',
    partly: '<circle cx="8" cy="8" r="3"/><path d="M8 2v1M2 8h1M3.8 3.8l.7.7M12.2 3.8l-.7.7"/><path d="M19 20h-8a4.5 4.5 0 1 1 1.5-8.75A5.5 5.5 0 0 1 19 13a3.5 3.5 0 0 1 0 7z"/>',
    cloud: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    fog: '<path d="M3 8h14M3 12h18M3 16h12M6 20h14"/>',
    drizzle: '<path d="M8 19v2M8 13v2M16 19v2M16 13v2M12 21v2M12 15v2M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/>',
    rain: '<path d="M16 13v8M8 13v8M12 15v8M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/>',
    snow: '<path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25M8 16h.01M8 20h.01M12 18h.01M12 22h.01M16 16h.01M16 20h.01"/>',
    storm: '<path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9M13 11l-4 6h6l-4 6"/>'
  };
  function icon(kind) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[kind] || ICONS.cloud) + "</svg>";
  }

  // Gọi API (có lưu tạm 10 phút trong sessionStorage cho đỡ gọi lại khi chuyển trang)
  function fetchWeather(cities) {
    var url = "https://api.open-meteo.com/v1/forecast" +
      "?latitude=" + cities.map(function (c) { return c.lat; }).join(",") +
      "&longitude=" + cities.map(function (c) { return c.lon; }).join(",") +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max" +
      "&timezone=Asia%2FBangkok&forecast_days=7";
    var key = "bao-wx:" + url;

    try {
      var hit = JSON.parse(sessionStorage.getItem(key) || "null");
      if (hit && Date.now() - hit.t < 600000) return Promise.resolve(hit.d);
    } catch (e) {}

    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 9000);
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) {
        clearTimeout(timer);
        d = Array.isArray(d) ? d : [d];
        try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
        return d;
      })
      .catch(function (err) { clearTimeout(timer); throw err; });
  }

  // 8a. Thanh thời tiết nhỏ ở đầu mỗi trang (Hà Nội)
  var mini = document.getElementById("wx-mini");
  if (mini) {
    fetchWeather([CITIES[0]]).then(function (d) {
      var c = d[0].current, w = describe(c.weather_code);
      mini.innerHTML = icon(w.kind) + "<span>Hà Nội " + Math.round(c.temperature_2m) + "°C, " + w.text.toLowerCase() + "</span>";
      mini.hidden = false;
    }).catch(function () { /* không có mạng thì ẩn thanh này */ });
  }

  // 8b. Trang Thời tiết: thẻ các thành phố + bảng dự báo 7 ngày
  var cardsBox = document.getElementById("wx-cards");
  var detailBox = document.getElementById("wx-detail");
  if (cardsBox && detailBox) {
    var data = null, selected = 0;

    var weekday = function (iso, i) {
      var d = new Date(iso + "T00:00:00");
      var name = new Intl.DateTimeFormat("vi-VN", { weekday: "long" }).format(d);
      name = name.charAt(0).toUpperCase() + name.slice(1);
      return { main: i === 0 ? "Hôm nay" : name, sub: d.getDate() + "/" + (d.getMonth() + 1) };
    };

    var renderCards = function () {
      cardsBox.innerHTML = "";
      CITIES.forEach(function (city, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "wcard";
        b.setAttribute("aria-pressed", i === selected ? "true" : "false");
        var c = data[i].current, w = describe(c.weather_code);
        b.innerHTML =
          '<span class="city">' + city.name + "</span>" +
          '<span class="temp">' + Math.round(c.temperature_2m) + "°</span>" +
          '<span class="cond">' + icon(w.kind) + w.text + "</span>" +
          '<span class="sub">Độ ẩm ' + Math.round(c.relative_humidity_2m) + "% · Gió " + Math.round(c.wind_speed_10m) + " km/h</span>";
        b.addEventListener("click", function () { selected = i; renderCards(); renderDetail(); });
        cardsBox.appendChild(b);
      });
    };

    var renderDetail = function () {
      var city = CITIES[selected], d = data[selected], c = d.current, dy = d.daily;
      var lo = Math.min.apply(null, dy.temperature_2m_min), hi = Math.max.apply(null, dy.temperature_2m_max);
      var span = Math.max(hi - lo, 1);
      var rows = dy.time.map(function (t, i) {
        var w = describe(dy.weather_code[i]), day = weekday(t, i);
        var left = ((dy.temperature_2m_min[i] - lo) / span) * 100;
        var width = ((dy.temperature_2m_max[i] - dy.temperature_2m_min[i]) / span) * 100;
        return '<li class="wrow">' +
          '<span class="day">' + day.main + "<small>" + day.sub + "</small></span>" +
          icon(w.kind) +
          "<span>" + w.text + "</span>" +
          '<span class="rain">' + (dy.precipitation_probability_max[i] == null ? "–" : dy.precipitation_probability_max[i] + "%") + "</span>" +
          '<span class="range-wrap"><span>' + Math.round(dy.temperature_2m_min[i]) + '°</span><span class="range"><i style="left:' + left.toFixed(1) + "%;width:" + Math.max(width, 4).toFixed(1) + '%"></i></span><span>' + Math.round(dy.temperature_2m_max[i]) + "°</span></span>" +
          "</li>";
      }).join("");
      detailBox.innerHTML =
        "<h3>" + city.name + ": dự báo 7 ngày</h3>" +
        '<p class="now">Hiện tại ' + Math.round(c.temperature_2m) + "°C, cảm giác như " + Math.round(c.apparent_temperature) + "°C. Cột bên phải là khả năng có mưa.</p>" +
        '<ul class="wrows">' + rows + "</ul>";
    };

    // Trạng thái chờ rồi gọi dữ liệu
    cardsBox.innerHTML = CITIES.map(function (c) {
      return '<div class="wcard skeleton"><span class="city">' + c.name + '</span><span class="temp">--°</span><span class="cond">Đang tải…</span></div>';
    }).join("");

    fetchWeather(CITIES).then(function (d) {
      data = d;
      renderCards();
      renderDetail();
      var stamp = document.getElementById("wx-stamp");
      if (stamp) stamp.textContent = "Cập nhật lúc " + new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) + " hôm nay.";
    }).catch(function () {
      cardsBox.innerHTML = "";
      detailBox.innerHTML = '<div class="wmsg">Không tải được dữ liệu thời tiết. Hãy kiểm tra kết nối Internet rồi tải lại trang.</div>';
    });
  }
})();
