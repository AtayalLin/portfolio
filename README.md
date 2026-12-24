<div align="center">

# 林家齊｜前端工程師作品集

以 Angular 19 + TypeScript 為主力，可用 Vue 3、React 19 獨立開發，<br>
並具備 ASP.NET Core 與 Spring Boot 後端實作能力。

**[線上網站](https://atayallin.github.io/portfolio/)**　·　**[線上履歷](https://atayallin.github.io/portfolio/contact.html)**　·　**[聯絡信箱](mailto:a437777@gmail.com)**

![HTML5](https://img.shields.io/badge/HTML5-16212B?style=flat-square)
![CSS3](https://img.shields.io/badge/CSS3-16212B?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-16212B?style=flat-square)
![無框架](https://img.shields.io/badge/無框架、無建置工具-5C7A2B?style=flat-square)
![WCAG AA](https://img.shields.io/badge/WCAG-AA-5C7A2B?style=flat-square)

<a href="https://atayallin.github.io/portfolio/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/cover-dark.webp">
    <img src="docs/cover-light.webp" alt="作品集首頁：姓名旁有製圖尺寸線，游標處顯示十字線與座標" width="100%">
  </picture>
</a>

</div>

## 關於這個網站

這是我的求職作品集，用純 HTML、CSS、JavaScript 手寫。目標是讓招募方在幾分鐘內看懂我的經歷與作品，並且能直接動手驗證。

視覺結合**建築製圖**與 **Git 版本控制**：方格底紋、尺寸線、圖說標題欄，加上以 commit graph 呈現的經歷。

## 可以動手操作的部分

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/lab.webp" alt="互動拆解：關閉交易與鎖定後，庫存變成負數">
      <br><strong>互動拆解：出餐扣庫存</strong><br>
      模擬兩人同時出餐。關掉「交易與鎖定」再跑一次，就能看到庫存變成負數。
    </td>
    <td width="50%" valign="top">
      <img src="docs/roles.webp" alt="身分切換：老闆、店長、店員看到不同畫面">
      <br><strong>身分切換</strong><br>
      直接比較同一套進銷存系統中，老闆、店長、店員的畫面與權限數。
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/palette.webp" alt="快速選單：可搜尋區塊、作品與動作">
      <br><strong>快速選單</strong><br>
      按 <kbd>Ctrl</kbd> + <kbd>K</kbd>（Mac 為 <kbd>⌘</kbd> + <kbd>K</kbd>）搜尋區塊、作品與動作，全程可用鍵盤操作。
    </td>
    <td width="50%" valign="top">
      <img src="docs/career.webp" alt="經歷以 commit graph 呈現">
      <br><strong>Commit graph 經歷</strong><br>
      主線是工作與轉職，支線是空檔期，<code>HEAD</code> 標示目前狀態。
    </td>
  </tr>
</table>

## 收錄作品

### 主要專案

| 專案 | 角色 | 技術 | 連結 |
|:--|:--|:--|:--|
| **餐飲進銷存系統**<br>ASP.NET Core 版 | 個人，全端 | ASP.NET Core 10、EF Core、SQL Server、Vue 3 | [Codespaces](https://codespaces.new/AtayalLin/restaurant-inventory-system-dotnet?quickstart=1)<br>[原始碼](https://github.com/AtayalLin/restaurant-inventory-system-dotnet) |
| **懶飽飽智慧點餐系統** | 8 人團隊，前端負責人 | Angular 19、Signals、Spring Boot、Playwright | [原始碼](https://github.com/AtayalLin/LazyBaoBao-Frontend) |
| **智慧餐飲進銷存**<br>React + Spring Boot 版 | 個人，前後端 | React 19、TanStack Query、Spring Boot、MySQL、n8n、NVIDIA NIM | [展示](https://atayallin.github.io/restaurant-inventory-system-React/)<br>[前端](https://github.com/AtayalLin/restaurant-inventory-system-React)、[後端](https://github.com/AtayalLin/restaurant-inventory-system-api) |
| **QSDemo 問卷管理系統** | 個人，前後端 | Angular 19、Spring Boot、MySQL | [展示](https://atayallin.github.io/Angular-qsdemo/)<br>[原始碼](https://github.com/AtayalLin/Angular-qsdemo) |

### 其他作品

| 專案 | 類型 | 技術 | 連結 |
|:--|:--|:--|:--|
| **日式電商 Demo** | 個人專案 | Vue 3、Pinia、Zod、Vitest | [展示](https://atayallin.github.io/Vueshop-Side-Project-Demo-/)、[原始碼](https://github.com/AtayalLin/Vueshop-Side-Project-Demo-) |
| **模擬遊戲大廳** | 公司前端試題 | Vue 3、Pinia、GSAP | [展示](https://atayallin.github.io/Igs-test-vue/)、[原始碼](https://github.com/AtayalLin/Igs-test-vue) |
| **日本美食推薦網** | 早期練習 | HTML、CSS、JavaScript | [展示](https://atayallin.github.io/portfolio/作品1/index.html)、[原始碼](作品1/) |

## 技術重點

| 項目 | 做法 |
|:--|:--|
| **模擬邏輯與畫面分離** | `js/lab.js` 的 `simulate()` 是純函式，只計算步驟與庫存，畫面只負責播放 |
| **主題切換** | View Transitions 從按鈕位置圓形展開；載入前先套用主題，避免閃爍 |
| **捲動動畫** | CSS scroll-driven animations；不支援的瀏覽器直接顯示完成狀態 |
| **視覺特效** | 移動只用 `transform`，以 `requestAnimationFrame` 合併更新；可從快速選單關閉 |
| **快速選單** | 原生 `<dialog>` 處理焦點與 <kbd>Esc</kbd>，清單採 WAI-ARIA combobox 模式 |
| **無障礙** | 文字對比達 WCAG AA、鍵盤可操作、尊重 `prefers-reduced-motion` |
| **效能** | 截圖使用 WebP；影片壓縮為 720p 無聲版（約 240 MB 降至 14 MB），捲到才載入 |
| **響應式** | 1080、760、480 px 三個主要斷點 |

## 在本機執行

不需要安裝套件，下載後用任何靜態伺服器開啟即可。

```bash
git clone https://github.com/AtayalLin/portfolio.git
cd portfolio
npx serve
```

也可以用 VS Code 的 Live Server 開啟 `index.html`。

## 專案結構

```text
portfolio/
├── index.html          主頁面
├── contact.html        履歷線上瀏覽頁
├── app.js              主題、篩選、身分切換、影片播放、側欄進度
├── js/
│   ├── lab.js          互動拆解
│   ├── palette.js      快速選單
│   └── effects.js      視覺特效
├── style/
│   ├── site.css        全站樣式與淺色、深色色票
│   └── effects.css     視覺特效樣式
├── docs/               README 截圖
├── og.jpg、favicon.svg  社群分享圖與網站圖示
├── 照片/、影片/         作品截圖與操作影片
├── 履歷pdf/            履歷 PDF
└── 作品1/              日本美食推薦網（站內展示）
```

`專案1/`、`專案2/`、`p3-0資源包/` 是早期練習與素材，`style/style.*` 與 `style/bubble.css` 是舊版樣式，目前的頁面都沒有使用。

<details>
<summary><strong>設計系統</strong></summary>

<br>

| 用途 | 淺色 | 深色 |
|:--|:--|:--|
| 背景 | `#F4F5F1` | `#12181E` |
| 主文字 | `#16212B` | `#E8ECE5` |
| 橄欖綠：主色、主線 | `#5C7A2B` | `#9DBE5E` |
| 琥珀：空檔期支線 | `#B97A12` | `#E2A642` |

| 字體 | 用途 |
|:--|:--|
| Noto Serif TC | 姓名、標題、數字 |
| IBM Plex Sans、Noto Sans TC | 內文 |
| IBM Plex Mono | 日期、技術標籤、尺寸標註 |

</details>

<details>
<summary><strong>維護說明</strong></summary>

<br>

**修改 CSS 或 JavaScript**：把 HTML 裡對應檔案的 `?v=` 版本號加 1，訪客才不會讀到舊快取。

**更新履歷**：替換 `履歷pdf/` 的檔案，並同步修改 `index.html` 與 `contact.html` 的連結。

**新增操作影片**：先壓縮再放進 `影片/`，然後複製一組 `.media--video` 區塊，修改 `data-src`、`poster` 與時長。

```bash
ffmpeg -i 原始影片.mp4 -an -vf "fps=30,scale=1280:-2" -c:v libx264 -crf 30 -preset slow -movflags +faststart 影片/新作品.mp4
```

</details>

<details>
<summary><strong>更新紀錄</strong></summary>

<br>

| 日期 | 內容 |
|:--|:--|
| 2026/12/24 | 補上 AI 功能說明（LLM 查詢助理、補貨建議、菜單文案）與 AI 應用技能，更新履歷 PDF |
| 2026/12/22 | 依新版履歷更新內容，加入互動拆解、作品篩選、身分切換、快速選單與視覺特效；專案由 `AtayaHtml` 改名為 `portfolio` |
| 2026/10/12 | 全面翻新為「建築製圖 × Git」設計，經歷改為 commit graph，加入作品操作影片 |
| 2026/05/26 | 年度報告風格版本 |
| 2026/05/19 | Glassmorphism 風格版本 |

</details>

## 聯絡方式

| 管道 | 內容 |
|:--|:--|
| **Email** | [a437777@gmail.com](mailto:a437777@gmail.com) |
| **GitHub** | [github.com/AtayalLin](https://github.com/AtayalLin) |
| **工作地點** | 高雄、台北、新北、台中，可遠端 |
| **履歷** | [線上瀏覽](https://atayallin.github.io/portfolio/contact.html)、[PDF](履歷pdf/林家齊履歷_20261224.pdf) |

---

<sub>程式碼可自由參考學習。個人照片、作品影片與履歷為個人資料，僅供求職瀏覽，不在授權範圍內。</sub>
