# Base64 Decoder Chrome Extension

這是一個 Chrome 擴充功能，用來在 Kibana 等頁面自動將 logs 中的 Base64 編碼文字解碼成可讀內容，讓你更方便閱讀與除錯。

---

## 功能介紹

安裝後，本擴充功能會在 Chrome 的右鍵選單中新增一個項目：

- **啟用 logs 自動 decode (本分頁)**  
  在頁面空白處按右鍵時出現，可在目前這個分頁啟用「logs 自動解碼」模式，協助你在 Kibana 等 logs 頁面，自動把特定欄位中的 Base64 內容解碼成可讀文字。

> 本版本僅提供「啟用 logs 自動 decode (本分頁)」這項功能，不支援針對選取文字單獨解碼。

---

## 安裝方式（開發模式）

1. 開啟 Chrome，在網址列輸入：`chrome://extensions/`。
2. 開啟右上角 **Developer mode（開發者模式）**。
3. 點選 **「Load unpacked（載入未封裝項目）」**。
4. 選擇此專案所在的資料夾（例如：`kibana-log-b64decoder`）。
5. 確認擴充功能已出現在列表並啟用，會顯示對應的 icon。

---

## 使用方式

### 在 Kibana 等 logs 頁面啟用自動解碼（啟用 logs 自動 decode (本分頁)）

1. 前往 Kibana 的 logs / Discover / APM 等頁面，讓畫面上出現你要查看的 logs。
2. 在頁面「空白處」按滑鼠右鍵（不用先選取文字）。
3. 在右鍵選單中點選 **「啟用 logs 自動 decode (本分頁)」**。
4. 啟用後，這個分頁中的相關 logs 內容會自動嘗試解碼成可讀文字，你可以直接在畫面上閱讀解碼後的結果。
5. 如果重新整理分頁，自動解碼模式會重置，如需再次使用，請重新點一次 **「啟用 logs 自動 decode (本分頁)」**。
