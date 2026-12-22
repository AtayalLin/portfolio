/**
 * 林家齊 個人網站 · app.js
 * 純 Vanilla JavaScript，無框架、無建置工具
 *  主題切換、姓名尺寸線、作品篩選、身分切換、影片自動播放、側欄進度、經歷進場
 *  其他模組：js/lab.js（互動拆解）、js/palette.js（快速選單）
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 主題切換 ---------- */
  var themeBtn = document.querySelector(".theme-btn");
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeBtn) {
      var isInk = theme === "ink";
      themeBtn.setAttribute("aria-pressed", String(isInk));
      themeBtn.setAttribute("aria-label", isInk ? "切換淺色模式" : "切換深色模式");
    }
    if (metaTheme) metaTheme.setAttribute("content", theme === "ink" ? "#12181E" : "#F4F5F1");
  }

  applyTheme(root.getAttribute("data-theme") === "ink" ? "ink" : "paper");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "ink" ? "paper" : "ink";
      if (document.startViewTransition && !reduceMotion) {
        /* 新主題從按鈕位置以圓形展開；不支援的瀏覽器直接切換 */
        var box = themeBtn.getBoundingClientRect();
        var x = box.left + box.width / 2, y = box.top + box.height / 2;
        var r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        root.classList.add("is-theming");
        var vt = document.startViewTransition(function () { applyTheme(next); });
        vt.ready.then(function () {
          root.animate(
            { clipPath: ["circle(0 at " + x + "px " + y + "px)", "circle(" + r + "px at " + x + "px " + y + "px)"] },
            { duration: 520, easing: "cubic-bezier(.25, 1, .5, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        }).catch(function () { /* 連續點擊時前一次轉場會被略過 */ });
        vt.finished.finally(function () { root.classList.remove("is-theming"); });
      } else {
        applyTheme(next);
      }
      try { localStorage.setItem("ataya-theme", next); } catch (e) { /* 無痕模式等情況略過 */ }
    });
  }

  /* ---------- 姓名尺寸線：標出目前實際的渲染尺寸 ---------- */
  var nameEl = document.querySelector(".dim .hero__name");
  if (nameEl && "ResizeObserver" in window) {
    var dimW = document.querySelector('[data-dim="w"]');
    var dimH = document.querySelector('[data-dim="h"]');
    new ResizeObserver(function () {
      dimW.textContent = Math.round(nameEl.offsetWidth);
      dimH.textContent = Math.round(nameEl.offsetHeight);
    }).observe(nameEl);
  }

  /* ---------- 作品篩選 ---------- */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var works = Array.prototype.slice.call(document.querySelectorAll("#work [data-tech]"));
  var countEl = document.querySelector(".filter__count");
  var minisTitle = document.querySelector("[data-minis-title]");
  var currentFilter = "all";

  function applyFilter(tech) {
    currentFilter = tech;
    var n = 0;
    works.forEach(function (el) {
      var on = tech === "all" || el.getAttribute("data-tech").split(" ").indexOf(tech) > -1;
      el.hidden = !on;
      if (on) n += 1;
    });
    filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === tech)); });
    minisTitle.hidden = !works.some(function (el) { return !el.hidden && el.classList.contains("mini"); });
    countEl.textContent = "顯示 " + n + " 件作品";
  }

  if (filterBtns.length) {
    applyFilter("all");
    filterBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var tech = b.getAttribute("data-filter");
        if (tech === currentFilter) return;
        if (document.startViewTransition && !reduceMotion) {
          document.startViewTransition(function () { applyFilter(tech); }).ready.catch(function () {});
        } else applyFilter(tech);
      });
    });
    document.querySelectorAll("[data-filter-link]").forEach(function (a) {
      a.addEventListener("click", function () { applyFilter(a.getAttribute("data-filter-link")); });
    });
    /* 連到特定作品的連結，要先確定它沒有被篩掉 */
    document.querySelectorAll('.proof a, .feature a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function () { applyFilter("all"); });
    });
    document.addEventListener("portfolio:filter", function (e) { applyFilter(e.detail); });
  }

  /* ---------- 身分切換：同一套系統的三種畫面 ---------- */
  var roles = document.querySelector("[data-roles]");
  if (roles) {
    var roleBtns = Array.prototype.slice.call(roles.querySelectorAll("button[data-role]"));
    roleBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var role = btn.getAttribute("data-role");
        roleBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        roles.querySelectorAll("img").forEach(function (img) { img.classList.toggle("is-on", img.getAttribute("data-role") === role); });
        roles.querySelector("[data-role-count]").textContent = btn.getAttribute("data-count");
        roles.querySelector("[data-role-text]").textContent = btn.getAttribute("data-text");
      });
    });
  }

  /* ---------- 複製 Email ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var label = btn.querySelector("span");
    var timer;
    btn.addEventListener("click", function () {
      var write = navigator.clipboard ? navigator.clipboard.writeText(btn.getAttribute("data-copy")) : Promise.reject();
      write.then(function () { label.textContent = "已複製"; }, function () { label.textContent = "請手動複製"; })
        .then(function () { clearTimeout(timer); timer = setTimeout(function () { label.textContent = "複製"; }, 2000); });
    });
  });

  /* ---------- 作品影片：捲到畫面內自動播放（靜音、循環），離開畫面暫停 ---------- */
  var videoBoxes = Array.prototype.slice.call(document.querySelectorAll(".media--video"));

  videoBoxes.forEach(function (box) {
    var video = box.querySelector("video");
    var btn = box.querySelector(".media__toggle");
    var state = box.querySelector(".media__state");
    var name = video.getAttribute("aria-label").replace("（無聲）", "");
    box._userPaused = reduceMotion;   /* 偏好減少動態時，預設不自動播放 */

    function load() {
      if (!video.getAttribute("src")) { video.src = video.getAttribute("data-src"); }
    }
    function setUI(paused) {
      if (paused) btn.setAttribute("data-paused", ""); else btn.removeAttribute("data-paused");
      btn.setAttribute("aria-label", (paused ? "播放" : "暫停") + name);
      state.textContent = paused ? "播放影片" : "播放中";
    }
    box._play = function () {
      load();
      var p = video.play();
      if (p && p.catch) p.catch(function () { setUI(true); });
      setUI(false);
    };
    box._pause = function () { video.pause(); setUI(true); };

    setUI(true);
    btn.addEventListener("click", function () {
      if (video.paused) { box._userPaused = false; box._play(); }
      else { box._userPaused = true; box._pause(); }
    });
  });

  if ("IntersectionObserver" in window && videoBoxes.length) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var box = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          if (!box._userPaused) box._play();
        } else if (!box.querySelector("video").paused) {
          box._pause();
        }
      });
    }, { threshold: [0, 0.35] });
    videoBoxes.forEach(function (box) { videoObserver.observe(box); });
  }

  /* ---------- 兩側欄：目前區塊名稱與 commit 進度 ---------- */
  var railLinks = Array.prototype.slice.call(document.querySelectorAll(".rail__dots a"));
  var railFill = document.querySelector(".rail--right");
  var railLabel = document.querySelector("[data-rail-label]");
  var railTargets = railLinks.map(function (a) { return document.getElementById(a.getAttribute("data-for")); });
  var darkBands = Array.prototype.slice.call(document.querySelectorAll(".section--dark, .contact"));
  var lastIndex = -1;
  var ticking = false;

  function updateRails() {
    ticking = false;
    if (!railLinks.length) return;
    var probe = window.scrollY + window.innerHeight * 0.4;
    var index = 0;
    railTargets.forEach(function (el, i) { if (el && el.offsetTop <= probe) index = i; });

    /* 進度 = 已經過的區塊 + 目前區塊內的比例 */
    var cur = railTargets[index];
    var next = railTargets[index + 1];
    var span = next ? next.offsetTop - cur.offsetTop : cur.offsetHeight;
    var frac = Math.min(1, Math.max(0, (probe - cur.offsetTop) / Math.max(span, 1)));
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    var progress = atBottom ? 1 : (index + (next ? frac : 0)) / (railLinks.length - 1);
    if (railFill) railFill.style.setProperty("--progress", Math.min(1, progress).toFixed(4));
    if (atBottom) index = railLinks.length - 1;

    /* 側欄疊在深色區塊上時換成淺色字 */
    var mid = window.innerHeight / 2;
    var onDark = darkBands.some(function (el) {
      var box = el.getBoundingClientRect();
      return box.top <= mid && box.bottom >= mid;
    });
    root.classList.toggle("rails-on-dark", onDark);

    if (index === lastIndex) return;
    lastIndex = index;
    railLinks.forEach(function (a, i) {
      a.classList.toggle("is-done", i < index);
      a.classList.toggle("is-current", i === index);
      if (i === index) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    if (railLabel) {
      var text = index === 0 ? "前端工程師" : railLinks[index].getAttribute("data-label");
      if (reduceMotion) { railLabel.textContent = text; return; }
      railLabel.classList.add("is-swapping");
      setTimeout(function () { railLabel.textContent = text; railLabel.classList.remove("is-swapping"); }, 200);
    }
  }

  function requestRails() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateRails); }
  }
  window.addEventListener("scroll", requestRails, { passive: true });
  window.addEventListener("resize", requestRails);
  updateRails();

  if (!("IntersectionObserver" in window)) return;

  /* ---------- 2. 導覽高亮 ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var linkById = {};
  navLinks.forEach(function (a) { linkById[a.getAttribute("href").slice(1)] = a; });

  var sections = Object.keys(linkById)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  var navObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      navLinks.forEach(function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
      var link = linkById[entry.target.id];
      if (link) { link.classList.add("is-active"); link.setAttribute("aria-current", "true"); }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach(function (s) { navObserver.observe(s); });

  /* ---------- 3. 經歷進場 ---------- */
  var graph = document.querySelector(".graph");
  if (!graph || reduceMotion) return;

  graph.classList.add("is-armed");
  var nodes = graph.querySelectorAll(".node");

  var nodeObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      nodeObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px" });

  Array.prototype.forEach.call(nodes, function (n) { nodeObserver.observe(n); });
})();
