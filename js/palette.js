/**
 * 快速選單（Ctrl／⌘ + K）
 * 原生 <dialog> 負責焦點鎖定與 Esc 關閉；清單採 WAI-ARIA combobox 模式。
 */
(function () {
  "use strict";

  var dialog = document.querySelector("[data-palette]");
  if (!dialog || !dialog.showModal) {
    document.querySelectorAll("[data-palette-open]").forEach(function (b) { b.hidden = true; });
    return;
  }

  var input = dialog.querySelector("input");
  var list = dialog.querySelector("ul");
  var empty = dialog.querySelector(".palette__empty");
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  document.querySelectorAll("[data-palette-key]").forEach(function (k) { k.textContent = isMac ? "⌘ K" : "Ctrl K"; });

  function go(hash) { return function () { location.hash = hash; }; }
  function project(hash) {
    return function () {
      document.dispatchEvent(new CustomEvent("portfolio:filter", { detail: "all" }));
      /* 相同 hash 不會再次捲動，所以直接指定目標 */
      document.querySelector(hash).scrollIntoView();
      history.replaceState(null, "", hash);
    };
  }
  function click(selector) { return function () { document.querySelector(selector).click(); }; }

  var ITEMS = [
    { group: "區塊", label: "專案作品", keys: "work projects", run: go("#work") },
    { group: "區塊", label: "互動拆解：出餐扣庫存", keys: "lab demo 交易 鎖定", run: go("#lab") },
    { group: "區塊", label: "工作經歷與轉職歷程", keys: "career experience", run: go("#career") },
    { group: "區塊", label: "技術能力", keys: "skills 技能", run: go("#skills") },
    { group: "區塊", label: "學歷、培訓與證照", keys: "education certificate", run: go("#credentials") },
    { group: "區塊", label: "聯絡", keys: "contact email 電話", run: go("#contact") },
    { group: "作品", label: "餐飲進銷存：ASP.NET Core 版", keys: "dotnet c# vue sql server", run: project("#dotnet") },
    { group: "作品", label: "懶飽飽智慧點餐系統", keys: "angular pos spring playwright", run: project("#lazybaobao") },
    { group: "作品", label: "智慧餐飲進銷存：React 版", keys: "react spring boot", run: project("#react-inventory") },
    { group: "作品", label: "QSDemo 問卷管理系統", keys: "angular spring", run: project("#qsdemo") },
    { group: "動作", label: "下載履歷 PDF", keys: "resume cv", run: click('.topbar a[download]') },
    { group: "動作", label: "複製 Email", keys: "copy mail 聯絡", run: click("[data-copy]"), after: "#contact" },
    { group: "動作", label: "切換深色／淺色", keys: "theme dark light 主題", run: click(".theme-btn") },
    { group: "動作", label: "開啟／關閉視覺特效", keys: "effects fx 動畫", run: function () { document.dispatchEvent(new CustomEvent("portfolio:fx")); } },
    { group: "動作", label: "開啟 GitHub", keys: "github source 原始碼", run: function () { window.open("https://github.com/AtayalLin", "_blank", "noopener"); } }
  ];

  var shown = [];
  var active = 0;

  function setActive(i) {
    if (!shown.length) { input.removeAttribute("aria-activedescendant"); return; }
    active = (i + shown.length) % shown.length;
    list.querySelectorAll("[role=option]").forEach(function (el, n) {
      var on = n === active;
      el.setAttribute("aria-selected", String(on));
      if (on) { input.setAttribute("aria-activedescendant", el.id); el.scrollIntoView({ block: "nearest", behavior: "instant" }); }
    });
  }

  function render() {
    var words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    shown = ITEMS.filter(function (it) {
      var hay = (it.group + " " + it.label + " " + it.keys).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    });
    list.textContent = "";
    shown.forEach(function (it, n) {
      var li = document.createElement("li");
      var label = document.createElement("span");
      var group = document.createElement("small");
      li.id = "palette-opt-" + n;
      li.setAttribute("role", "option");
      label.textContent = it.label;
      group.textContent = it.group;
      li.append(label, group);
      li.addEventListener("pointermove", function () { if (active !== n) setActive(n); });
      li.addEventListener("click", function () { choose(n); });
      list.appendChild(li);
    });
    empty.hidden = shown.length > 0;
    setActive(0);
  }

  function open() {
    if (dialog.open) return;
    input.value = "";
    render();
    dialog.showModal();
    input.focus();
  }

  function choose(n) {
    var it = shown[n];
    if (!it) return;
    dialog.close();
    it.run();
    if (it.after) document.querySelector(it.after).scrollIntoView();
  }

  document.querySelectorAll("[data-palette-open]").forEach(function (b) { b.addEventListener("click", open); });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (dialog.open) dialog.close(); else open();
    }
  });
  input.addEventListener("input", render);
  input.addEventListener("keydown", function (e) {
    if (e.isComposing) return;   /* 注音選字時的 Enter 與方向鍵不處理 */
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") { e.preventDefault(); choose(active); }
  });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
})();
