const API_URL = "http://localhost:8000/api/log";

chrome.runtime.onInstalled.addListener(() => {
  console.log("[Baidu Input Logger] 插件已安装");
});

const VALID_TYPES = [
  "BAIDU_INPUT",
  "BAIDU_TEXTAREA",
  "BAIDU_HOVER_LINK",
  "BAIDU_REVERSE_SELECTION"
];

const sendToBackend = async (data) => {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (response.ok) {
      const result = await response.json();
      console.log("[Baidu Input Logger][background] 数据已成功发送到后端:", result);
      return result;
    } else {
      console.warn(`[Baidu Input Logger][background] 后端返回错误状态: ${response.status}`);
      return null;
    }
  } catch (error) {
    console.warn("[Baidu Input Logger][background] 发送数据到后端失败 (后端可能未启动):", error.message);
    return null;
  }
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  try {
    if (!message || !VALID_TYPES.includes(message.type)) {
      console.log("[Baidu Input Logger][background] 收到未知类型的消息:", message?.type);
      return;
    }

    const tabUrl = sender?.tab?.url || "unknown";
    const { type, value, timestamp, ...extra } = message;

    const logData = {
      type,
      value,
      timestamp,
      url: tabUrl,
      ...extra
    };

    console.log(`[Baidu Input Logger][background] [${type}]`, logData);

    sendToBackend(logData);

  } catch (error) {
    console.error("[Baidu Input Logger][background] 处理消息失败:", error);
  }
});
