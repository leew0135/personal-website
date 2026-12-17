# Wen-Chien Lee 個人網站

單頁式個人網站，原始碼放在 GitHub，由 Vercel 自動部署。所有文字內容都在 `content/` 資料夾裡，改內容不用碰程式碼。

---

## 一、第一次上線（只要做一次）

1. **建立 GitHub repo**
   到 github.com，按右上角 **+ → New repository**，名稱可以取 `personal-website`，選 **Public**，按 **Create repository**。
2. **上傳檔案**
   在新 repo 頁面點 **uploading an existing file**，把這個資料夾裡**除了 `node_modules`、`dist` 以外**的所有檔案和資料夾拖進去，按 **Commit changes**。
   （之後如果要常改，建議改用 GitHub Desktop，會比較方便。）
3. **接上 Vercel**
   到 vercel.com，按 **Add New → Project**，選剛剛的 repo，按 **Deploy**。設定都會從 `vercel.json` 自動讀取，不用改。
   大約一分鐘後會拿到網址，例如 `personal-website-xxx.vercel.app`。
4. **接上自己的網域**（買好網域之後）
   Vercel 專案頁面 → **Settings → Domains** → 輸入網域，照畫面指示到網域商那邊設定 DNS。
   網域定下來之後，記得回 toolkit 的 repo 把 `web/js/config.js` 的 `SITE.url` 改成新網址。

---

## 二、之後要改內容

在 GitHub 網頁上打開要改的檔案，按右上角的**鉛筆圖示**，改完按 **Commit changes**。Vercel 會在大約一分鐘內自動更新網站。

| 要改什麼 | 改哪個檔案 |
|---|---|
| 名字、開頭文字、數字列、About、連結、信箱 | `content/site.yaml` |
| 專案卡片（Projects） | `content/projects.yaml` |
| 研究卡片（Research） | `content/research.yaml` |
| 論文 | `content/publications.bib`（可以直接貼 Google Scholar 匯出的 BibTeX） |
| 論文縮圖、方法論文標記、期刊縮寫 | `content/publications-extra.yaml` |
| 經歷、學歷、技能、會議報告、撰寫中論文、獎項、教學、審稿、志工 | `content/cv.yaml` |
| 世界地圖上的點和連線 | `content/places.yaml` |
| Beyond research | `content/beyond.yaml` |
| 顏色（深色／淺色） | `src/styles.css` 最上面的 `--gold`、`--bg` 等變數 |

**注意格式**：`.yaml` 檔靠「縮排」判斷層級，請用空白鍵、不要用 Tab，並照著上下文的縮排對齊。改壞的話 Vercel 會部署失敗，網站會維持舊版，不會壞掉；把錯誤改回來再 commit 一次就好。

### 加一個新 project
1. 把圖片上傳到 `public/img/projects/`（PNG、JPG 或 SVG，寬度 1200 px 左右即可）。
2. 打開 `content/projects.yaml`，複製一整段 `- title: ...` 貼在最下面，改標題、文字、標籤、圖片檔名和按鈕連結。

### 加一篇新論文
1. 在 Google Scholar 匯出那篇的 BibTeX，貼到 `content/publications.bib` 最上面，**記得加一行 `doi={...},`**，網站才會出現 DOI 按鈕。
2. 有 TOC 圖的話，把圖放到 `public/img/pubs/`，再到 `content/publications-extra.yaml` 加上 `thumb:`。
3. 如果那篇原本列在 `cv.yaml` 的 `in_preparation`，記得把它從那裡刪掉。

### 加會議報告
PDF 放進 `public/files/talks/`，在 `content/cv.yaml` 的 `conferences` 最上面加一段。

### 換照片
- 大頭照：放到 `public/img/portrait.jpg`（正方形，至少 600×600）
- 開頭背景：放到 `public/img/hero.jpg`（橫式，寬度 1920 px 以上、畫面偏暗）

檔名一樣就會自動換上，沒有檔案時會用預設的姓名縮寫和夜空漸層。

### 換履歷或 CV
覆蓋 `public/files/Wen-Chien_Lee_resume.pdf` 或 `public/files/Wen-Chien_Lee_CV.pdf`，**檔名不要改**。放上網站前，請先拿掉電話和住址。

---

## 三、在自己電腦上預覽（選用）

需要先安裝 Node.js。

```
npm install
npm run build
```

完成後打開 `dist/index.html` 就能看到網站。

---

## 檔案結構

```
content/   ← 所有文字內容（平常只需要改這裡）
public/    ← 圖片、PDF、favicon
src/       ← 程式：build.mjs（組出網頁）、styles.css（樣式）、main.js（深淺色切換、選單、地圖提示）
dist/      ← 建置結果（自動產生，不用上傳）
```
