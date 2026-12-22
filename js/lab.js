/**
 * 互動拆解：出餐扣庫存
 * simulate() 是純函式，只負責算出每一步與庫存結果；下半部才處理畫面。
 */
(function () {
  "use strict";

  var PORTIONS = 10;
  var ITEMS = [
    { key: "cabbage", name: "高麗菜", per: 150 },
    { key: "pork", name: "豬肉片", per: 100 },
    { key: "noodle", name: "麵條", per: 200 }
  ];
  var STOCK = {
    enough: { cabbage: 4400, pork: 2800, noodle: 5000 },
    short: { cabbage: 4400, pork: 600, noodle: 5000 },
    race: { cabbage: 2400, pork: 1600, noodle: 3200 }
  };

  function need(item) { return item.per * PORTIONS; }

  /** 回傳 { start, steps: [{ who, text, tone, stock }], result: { tone, text } } */
  function simulate(scene, guarded) {
    var stock = Object.assign({}, STOCK[scene]);
    var steps = [];
    function log(who, text, tone) {
      steps.push({ who: who, text: text, tone: tone || "", stock: Object.assign({}, stock) });
    }
    function shortages() { return ITEMS.filter(function (i) { return stock[i.key] < need(i); }); }
    function deductAll() { ITEMS.forEach(function (i) { stock[i.key] -= need(i); }); }

    /* 有保護：鎖定 → 全部檢查 → 一次扣除，或整筆不扣 */
    function safeServe(who) {
      log(who, "鎖定 3 種食材，讀取最新庫存");
      var lack = shortages();
      if (lack.length) {
        log(who, "422：" + lack.map(function (i) { return i.name; }).join("、") + "不足，整筆不扣", "stop");
        return false;
      }
      deductAll();
      log(who, "3 種食材一次扣除，寫入出餐紀錄");
      log(who, "200：提交交易，釋放鎖定", "ok");
      return true;
    }

    var start = Object.assign({}, stock);
    var result;

    if (guarded) {
      if (scene === "race") {
        log("A", "送出 10 份");
        log("B", "同時送出 10 份，等待 A 釋放鎖定", "wait");
        safeServe("A");
        safeServe("B");
        result = { tone: "ok", text: "A 出餐成功，B 收到明確的不足清單。庫存沒有變成負數。" };
      } else {
        log("A", "送出 10 份");
        result = safeServe("A")
          ? { tone: "ok", text: "三種食材與出餐紀錄一起完成，帳目一致。" }
          : { tone: "ok", text: "高麗菜和麵條都沒有被扣，庫存維持原狀。" };
      }
    } else if (scene === "race") {
      log("A", "送出 10 份，讀到庫存足夠");
      log("B", "同時送出 10 份，也讀到庫存足夠");
      deductAll();
      log("A", "200：扣除 3 種食材", "ok");
      deductAll();
      log("B", "200：依剛才讀到的結果繼續扣", "stop");
      result = { tone: "bad", text: "兩筆都顯示成功，庫存卻變成負數，現場根本做不出第二份餐。" };
    } else {
      log("A", "送出 10 份");
      var failed = null;
      ITEMS.forEach(function (i) {
        if (failed) return;
        if (stock[i.key] < need(i)) { failed = i; log("A", i.name + "不足，中途失敗", "stop"); return; }
        stock[i.key] -= need(i);
        log("A", "扣除" + i.name + " " + need(i).toLocaleString("en-US") + " g");
      });
      if (!failed) log("A", "200：出餐完成", "ok");
      result = failed
        ? { tone: "bad", text: "餐沒有出，高麗菜卻已經被扣掉，帳目從這裡開始對不起來。" }
        : { tone: "ok", text: "只有一個人、食材又足夠時，看不出差別。換另外兩個情況試試。" };
    }
    return { start: start, steps: steps, result: result };
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { simulate: simulate, ITEMS: ITEMS }; return; }

  /* ---------- 畫面 ---------- */
  var lab = document.querySelector("[data-lab]");
  if (!lab) return;

  var STEP_MS = 620;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stockEl = lab.querySelector("[data-stock]");
  var logEl = lab.querySelector("[data-log]");
  var resultEl = lab.querySelector("[data-result]");
  var guardBtn = lab.querySelector("[data-guard]");
  var guardText = lab.querySelector("[data-guard-text]");
  var runBtn = lab.querySelector("[data-run]");
  var sceneBtns = Array.prototype.slice.call(lab.querySelectorAll("[data-scene]"));
  var state = { scene: "race", guarded: true, timer: 0 };

  var rows = ITEMS.map(function (item) {
    var li = document.createElement("li");
    li.innerHTML = '<span></span><b></b><i aria-hidden="true"><u></u></i>';
    li.firstChild.textContent = item.name;
    stockEl.appendChild(li);
    return { item: item, li: li, num: li.querySelector("b"), bar: li.querySelector("u") };
  });

  /* 扣庫存時，扣掉的數量從數字旁浮出 */
  function floatDelta(li, amount) {
    var tag = document.createElement("em");
    tag.className = "lab__delta";
    tag.setAttribute("aria-hidden", "true");
    tag.textContent = "−" + amount.toLocaleString("en-US");
    tag.addEventListener("animationend", function () { tag.remove(); });
    li.appendChild(tag);
  }

  function paintStock(stock, start) {
    rows.forEach(function (r) {
      var v = stock[r.item.key];
      if (r.last !== undefined && v < r.last && document.documentElement.classList.contains("fx")) floatDelta(r.li, r.last - v);
      r.last = v;
      r.num.textContent = v.toLocaleString("en-US").replace("-", "−") + " g";
      r.bar.style.transform = "scaleX(" + Math.max(0, v / start[r.item.key]).toFixed(4) + ")";
      r.li.classList.toggle("is-negative", v < 0);
      r.li.classList.toggle("is-changed", v !== start[r.item.key]);
    });
  }

  function addStep(step) {
    var li = document.createElement("li");
    var who = document.createElement("b");
    var text = document.createElement("span");
    who.textContent = "店員 " + step.who;
    text.textContent = step.text;
    li.className = "is-" + step.who.toLowerCase() + (step.tone ? " tone-" + step.tone : "");
    li.append(who, text);
    logEl.appendChild(li);
  }

  function reset() {
    clearTimeout(state.timer);
    logEl.textContent = "";
    resultEl.textContent = "";
    resultEl.className = "lab__result";
    var sim = simulate(state.scene, state.guarded);
    paintStock(sim.start, sim.start);
    return sim;
  }

  function run() {
    var sim = reset();
    var i = 0;
    function finish() {
      resultEl.textContent = sim.result.text;
      resultEl.classList.add("is-" + sim.result.tone);
      runBtn.textContent = "再執行一次";
    }
    function next() {
      addStep(sim.steps[i]);
      paintStock(sim.steps[i].stock, sim.start);
      i += 1;
      if (i < sim.steps.length) {
        if (reduceMotion) next(); else state.timer = setTimeout(next, STEP_MS);
      } else if (reduceMotion) finish(); else state.timer = setTimeout(finish, STEP_MS);
    }
    next();
  }

  sceneBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.scene = btn.getAttribute("data-scene");
      sceneBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
      run();
    });
  });
  guardBtn.addEventListener("click", function () {
    state.guarded = !state.guarded;
    guardBtn.setAttribute("aria-checked", String(state.guarded));
    guardText.textContent = state.guarded ? "開啟" : "關閉";
    run();
  });
  runBtn.addEventListener("click", run);
  reset();

  /* 第一次捲到時自動跑一次，讓人知道這裡可以操作 */
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      if (!logEl.children.length) run();
    }, { threshold: 0.5 });
    io.observe(lab);
  }
})();
