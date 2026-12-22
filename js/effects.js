/**
 * 視覺特效：CAD 十字游標、選取框、卡片邊緣光、commit 光點
 * 只在 html.fx 時作用；移動一律用 transform，並以 requestAnimationFrame 合併更新。
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var GRID = 28;
  var LIGHT = 420;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  function enabled() { return root.classList.contains("fx"); }
  function make(cls, parent, html) {
    var el = document.createElement("div");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    if (html) el.innerHTML = html;
    parent.appendChild(el);
    return el;
  }
  function move(el, x, y) { el.style.transform = "translate(" + x + "px," + y + "px)"; }

  /* 快速選單的開關 */
  document.addEventListener("portfolio:fx", function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var on = root.classList.toggle("fx");
    try { localStorage.setItem("ataya-fx", on ? "on" : "off"); } catch (e) { /* 無痕模式略過 */ }
  });

  /* ---------- commit 光點：只在看得到時播放 ---------- */
  var overview = document.querySelector(".ov");
  if (overview && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      overview.classList.toggle("is-live", entries[0].isIntersecting);
    }, { threshold: 0.4 }).observe(overview);
  }

  if (!finePointer) return;

  /* ---------- 開場：十字游標與格點吸附 ---------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var cad = make("fx-cad", hero, '<div class="fx-cad__light"><i></i></div><div class="fx-cad__h"></div><div class="fx-cad__v"></div><div class="fx-cad__snap"></div><div class="fx-cad__xy"></div>');
    var light = cad.children[0], tile = light.firstChild, lineH = cad.children[1], lineV = cad.children[2], snap = cad.children[3], xy = cad.children[4];
    var px = 0, py = 0, target = null, queued = false;

    var draw = function () {
      queued = false;
      var box = hero.getBoundingClientRect();
      var x = Math.round(px - box.left), y = Math.round(py - box.top);
      var lx = x - LIGHT / 2, ly = y - LIGHT / 2;
      move(light, lx, ly);
      /* 內層反向位移，讓亮起的格線永遠對齊底紋（底紋起點是 -1px） */
      var mod = function (n) { return ((n % GRID) + GRID) % GRID; };
      move(tile, -mod(lx + 1), -mod(ly + 1));
      move(lineH, 0, y);
      move(lineV, x, 0);
      var gx = Math.round((x + 1) / GRID) * GRID - 1, gy = Math.round((y + 1) / GRID) * GRID - 1;
      move(snap, gx - 5, gy - 5);
      xy.textContent = "x " + x + "  y " + y;
      move(xy, x + 14 + (x > box.width - 130 ? -130 : 0), y + 14);
      /* 游標在文字或卡片上時收起十字線，避免干擾閱讀 */
      cad.classList.toggle("is-busy", !!(target && target.closest(".hero__text > *, .tblock, .overview, .proof")));
    };
    hero.addEventListener("pointermove", function (e) {
      if (!enabled() || e.pointerType === "touch") { cad.classList.remove("is-on"); return; }
      px = e.clientX; py = e.clientY; target = e.target;
      cad.classList.add("is-on");
      if (!queued) { queued = true; requestAnimationFrame(draw); }
    }, { passive: true });
    window.addEventListener("scroll", function () { cad.classList.remove("is-on"); }, { passive: true });
    hero.addEventListener("pointerleave", function () { cad.classList.remove("is-on"); });
  }

  /* ---------- 作品：選取框標出實際渲染尺寸 ---------- */
  var frame = make("fx-select", document.body, "<i></i><i></i><i></i><i></i><b></b>");
  var size = frame.querySelector("b");
  var picked = null;
  function place() {
    if (!picked) return;
    var r = picked.getBoundingClientRect();
    frame.style.width = r.width + "px";
    frame.style.height = r.height + "px";
    move(frame, r.left + window.scrollX, r.top + window.scrollY);
    size.textContent = Math.round(r.width) + " × " + Math.round(r.height);
  }
  document.querySelectorAll("#work .media, .mini__shot").forEach(function (el) {
    el.addEventListener("pointerenter", function () {
      if (!enabled()) return;
      picked = el; place(); frame.classList.add("is-on");
    });
    el.addEventListener("pointerleave", function () { picked = null; frame.classList.remove("is-on"); });
  });
  window.addEventListener("scroll", function () { if (picked) requestAnimationFrame(place); }, { passive: true });

  /* ---------- 卡片邊緣光 ---------- */
  document.querySelectorAll(".tier, .summary, .mini").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  });
})();
