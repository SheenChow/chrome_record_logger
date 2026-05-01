chrome.runtime.onInstalled.addListener(() => {
  console.log("[Baidu Input Logger] 插件已安装");
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (!message || message.type !== "BAIDU_INPUT") {
    return;
  }

  const tabUrl = sender?.tab?.url || "unknown";
  console.log("[Baidu Input Logger][background] 捕获输入:", {
    value: message.value,
    timestamp: message.timestamp,
    url: tabUrl
  });
});
