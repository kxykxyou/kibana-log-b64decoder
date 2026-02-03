chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "b64-decode-kibana-logs-auto",
    title: "啟用 logs 自動 decode (本分頁)",
    contexts: ["page"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab || !tab.id) return;

  if (info.menuItemId === "b64-decode-kibana-logs-auto") {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (window.__b64KibanaLogsObserverEnabled) {
          console.log("[b64-decode-logs] 自動 decode 已啟用，略過重複設定。");
          return;
        }

        window.__b64KibanaLogsObserverEnabled = true;
        console.log("[b64-decode-logs] 啟用 logs 自動 decode 模式 (本分頁)");

        function safeBase64DecodeWithReason(str) {
          const original = str == null ? "" : String(str);
          const trimmed = original.trim();

          if (!trimmed) {
            return [null, "empty string after trim"];
          }

          let s = trimmed.replace(/-/g, "+").replace(/_/g, "/");
          const pad = s.length % 4;
          if (pad === 1) {
            return [null, `invalid length (${s.length}) % 4 == 1`];
          }
          if (pad === 2) s += "==";
          else if (pad === 3) s += "=";

          try {
            const binary = atob(s);
            const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
            const decoder = new TextDecoder("utf-8", { fatal: false });
            return [decoder.decode(bytes), null];
          } catch (e) {
            return [null, `atob/TextDecoder error: ${e && e.message ? e.message : e}`];
          }
        }

        function decodeKibanaLogNode(node, index) {
          const original = node.textContent || "";
          const [decoded, errorReason] = safeBase64DecodeWithReason(original);

          if (decoded !== null) {
            node.textContent = decoded;
            return { success: true, original, decoded };
          } else {
            console.warn("[b64-decode-logs] decode failed", { index, original, errorReason });
            return { success: false, original, errorReason };
          }
        }

        function decodeKibanaLogsOnceInline() {
          const nodes = document.querySelectorAll('[data-test-subj="discoverDataTableMessageValue"]');
          console.log(`[b64-decode-logs] *[data-test-subj="discoverDataTableMessageValue"] count: ${nodes.length}`);

          let successCount = 0;
          let failCount = 0;

          nodes.forEach((node, index) => {
            const { success } = decodeKibanaLogNode(node, index);
            if (success) successCount++;
            else failCount++;
          });

          if (successCount !== 0) {
            const msg = `已成功 decode ${successCount} 筆 logs` + (failCount ? `，有 ${failCount} 筆失敗` : "");
            console.log(msg);
            if (failCount) {
              console.log("[b64-decode-logs] 失敗筆數詳細原因已列在上方 warn log 中。");
            }
          } else {
            console.log("[b64-decode-logs] 目前畫面找不到可 decode 的 Base64 logs。");
          }
        }

        // 先對目前畫面上的做一次 decode
        decodeKibanaLogsOnceInline();

        const targetSelector = '[data-test-subj="discoverDataTableMessageValue"]';
        const root = document.body;

        const observer = new MutationObserver(mutations => {
          let newCount = 0;
          mutations.forEach(mutation => {
            mutation.addedNodes.forEach(node => {
              if (!(node instanceof HTMLElement)) return;

              if (node.matches && node.matches(targetSelector)) {
                decodeKibanaLogNode(node, `direct-${newCount}`);
                newCount++;
              }

              const inner = node.querySelectorAll ? node.querySelectorAll(targetSelector) : [];
              inner.forEach((child, idx) => {
                decodeKibanaLogNode(child, `child-${newCount}-${idx}`);
                newCount++;
              });
            });
          });

          if (newCount > 0) {
            console.log(`[b64-decode-logs] 自動 decode 新出現的 logs：${newCount} 筆`);
          }
        });

        observer.observe(root, {
          childList: true,
          subtree: true
        });

        window.__b64KibanaLogsObserver = observer;
      }
    });
  }
});

// 下面原本用來針對選取文字進行 Base64 decode 的功能已移除，
// 因目前僅保留「啟用 logs 自動 decode (本分頁)」這個功能。
