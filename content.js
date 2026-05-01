(() => {
  const LOG_PREFIX = "[Baidu Input Logger][content]";
  const TARGET_INPUT_SELECTORS = [
    "#kw",
    "input[name='wd']"
  ];

  const findKeywordInput = () => {
    for (const selector of TARGET_INPUT_SELECTORS) {
      const el = document.querySelector(selector);
      if (el instanceof HTMLInputElement) {
        return el;
      }
    }
    return null;
  };

  const logKeyword = (value) => {
    const payload = {
      type: "BAIDU_INPUT",
      value,
      timestamp: new Date().toISOString()
    };

    console.log(`${LOG_PREFIX} 当前输入:`, value);
    chrome.runtime.sendMessage(payload).catch((error) => {
      console.warn(`${LOG_PREFIX} 发送消息失败:`, error);
    });
  };

  const setupListener = () => {
    const inputEl = findKeywordInput();
    if (!inputEl) {
      console.warn(`${LOG_PREFIX} 未找到百度关键词输入框`);
      return false;
    }

    let lastValue = inputEl.value;
    inputEl.classList.add("baidu-input-logger-active");

    inputEl.addEventListener("input", (event) => {
      const value = event.target instanceof HTMLInputElement ? event.target.value : "";
      if (value === lastValue) {
        return;
      }
      lastValue = value;
      logKeyword(value);
    });

    console.log(`${LOG_PREFIX} 已开始监听输入框`);
    return true;
  };

  if (!setupListener()) {
    const observer = new MutationObserver(() => {
      if (setupListener()) {
        observer.disconnect();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
})();
