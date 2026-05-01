(() => {
  const LOG_PREFIX = "[Baidu Input Logger][content]";
  const TARGET_INPUT_SELECTORS = [
    "#kw",
    "input[name='wd']"
  ];
  const TARGET_TEXTAREA_SELECTORS = [
    "textarea[name='wd']",
    "textarea[class*='wd']"
  ];
  const HOVER_DELAY = 3000;

  const LOG_TYPES = {
    INPUT: "BAIDU_INPUT",
    TEXTAREA: "BAIDU_TEXTAREA",
    HOVER_LINK: "BAIDU_HOVER_LINK",
    REVERSE_SELECTION: "BAIDU_REVERSE_SELECTION"
  };

  const logData = (type, value, extra = {}) => {
    const payload = {
      type,
      value,
      timestamp: new Date().toISOString(),
      ...extra
    };

    console.log(`${LOG_PREFIX} [${type}]`, { value, ...extra });
    chrome.runtime.sendMessage(payload).catch((error) => {
      console.warn(`${LOG_PREFIX} 发送消息失败:`, error);
    });
  };

  const findKeywordInput = () => {
    for (const selector of TARGET_INPUT_SELECTORS) {
      const el = document.querySelector(selector);
      if (el instanceof HTMLInputElement) {
        return el;
      }
    }
    return null;
  };

  const findKeywordTextarea = () => {
    for (const selector of TARGET_TEXTAREA_SELECTORS) {
      const el = document.querySelector(selector);
      if (el instanceof HTMLTextAreaElement) {
        return el;
      }
    }
    return null;
  };

  const setupInputListener = () => {
    const inputEl = findKeywordInput();
    if (!inputEl) {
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
      logData(LOG_TYPES.INPUT, value);
    });

    console.log(`${LOG_PREFIX} 已开始监听输入框`);
    return true;
  };

  const setupTextareaListener = () => {
    const textareaEl = findKeywordTextarea();
    if (!textareaEl) {
      return false;
    }

    let lastValue = textareaEl.value;
    textareaEl.classList.add("baidu-textarea-logger-active");

    textareaEl.addEventListener("input", (event) => {
      const value = event.target instanceof HTMLTextAreaElement ? event.target.value : "";
      if (value === lastValue) {
        return;
      }
      lastValue = value;
      logData(LOG_TYPES.TEXTAREA, value);
    });

    console.log(`${LOG_PREFIX} 已开始监听textarea`);
    return true;
  };

  const setupHoverListener = () => {
    let hoverTimer = null;
    let currentHoveredLink = null;

    const handleMouseEnter = (event) => {
      const link = event.target.closest('a');
      if (!link || !link.href) {
        return;
      }

      clearTimeout(hoverTimer);
      currentHoveredLink = link;

      hoverTimer = setTimeout(() => {
        const linkText = link.textContent?.trim() || '';
        const linkHref = link.href;
        logData(LOG_TYPES.HOVER_LINK, linkText, {
          url: linkHref,
          hoverDuration: HOVER_DELAY
        });
      }, HOVER_DELAY);
    };

    const handleMouseLeave = () => {
      clearTimeout(hoverTimer);
      currentHoveredLink = null;
    };

    document.addEventListener('mouseover', handleMouseEnter);
    document.addEventListener('mouseout', handleMouseLeave);

    console.log(`${LOG_PREFIX} 已开始监听链接hover`);
    return true;
  };

  const setupReverseSelectionListener = () => {
    let lastSelectionText = '';

    const checkReverseSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) {
        return;
      }

      const range = selection.getRangeAt(0);
      const startContainer = range.startContainer;
      const endContainer = range.endContainer;
      const startOffset = range.startOffset;
      const endOffset = range.endOffset;

      const startRect = range.getBoundingClientRect();
      const selectionText = selection.toString().trim();

      if (!selectionText || selectionText === lastSelectionText) {
        return;
      }

      const anchorNode = selection.anchorNode;
      const focusNode = selection.focusNode;
      const anchorOffset = selection.anchorOffset;
      const focusOffset = selection.focusOffset;

      let isReverseSelection = false;

      if (anchorNode && focusNode) {
        const position = anchorNode.compareDocumentPosition(focusNode);

        if (position & Node.DOCUMENT_POSITION_PRECEDING) {
          isReverseSelection = true;
        } else if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
          isReverseSelection = false;
        } else if (anchorNode === focusNode) {
          isReverseSelection = anchorOffset > focusOffset;
        }
      }

      if (isReverseSelection && selectionText.length > 0) {
        lastSelectionText = selectionText;
        logData(LOG_TYPES.REVERSE_SELECTION, selectionText, {
          startX: startRect.left,
          startY: startRect.top,
          width: startRect.width,
          height: startRect.height
        });
      }
    };

    document.addEventListener('mouseup', checkReverseSelection);
    document.addEventListener('selectionchange', checkReverseSelection);

    console.log(`${LOG_PREFIX} 已开始监听反选内容`);
    return true;
  };

  const setupAllListeners = () => {
    const inputOk = setupInputListener();
    const textareaOk = setupTextareaListener();
    const hoverOk = setupHoverListener();
    const reverseSelectionOk = setupReverseSelectionListener();

    return inputOk || textareaOk || hoverOk || reverseSelectionOk;
  };

  if (!setupAllListeners()) {
    const observer = new MutationObserver(() => {
      if (setupAllListeners()) {
        observer.disconnect();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
})();
