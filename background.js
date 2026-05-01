chrome.runtime.onInstalled.addListener(() => {
  console.log("[Baidu Input Logger] 插件已安装");
});

const VALID_TYPES = [
  "BAIDU_INPUT",
  "BAIDU_TEXTAREA",
  "BAIDU_HOVER_LINK",
  "BAIDU_REVERSE_SELECTION"
];

chrome.runtime.onMessage.addListener((message, sender) => {
  if (!message || !VALID_TYPES.includes(message.type)) {
    return;
  }

  const tabUrl = sender?.tab?.url || "unknown";
  const { type, value, timestamp, ...extra } = message;

  console.log(`[Baidu Input Logger][background] [${type}]`, {
    value,
    timestamp,
    url: tabUrl,
    ...extra
  });
});
