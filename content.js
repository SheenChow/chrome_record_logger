(() => {
  const LOG_PREFIX = "[Baidu Input Logger][content]";
  const TARGET_INPUT_SELECTORS = [
    "#kw",
    "input[name='wd']"
  ];
  const TARGET_TEXTAREA_SELECTORS = [
    "textarea[name='wd']",
    "textarea[class*='wd']",
    "textarea"
  ];
  const HOVER_DELAY = 3000;

  const LOG_TYPES = {
    INPUT: "BAIDU_INPUT",
    TEXTAREA: "BAIDU_TEXTAREA",
    HOVER_LINK: "BAIDU_HOVER_LINK",
    REVERSE_SELECTION: "BAIDU_REVERSE_SELECTION"
  };

  const logData = (type, value, extra = {}) => {
    try {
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
    } catch (error) {
      console.error(`${LOG_PREFIX} 记录数据失败:`, error);
    }
  };

  const findKeywordInput = () => {
    try {
      for (const selector of TARGET_INPUT_SELECTORS) {
        const el = document.querySelector(selector);
        if (el instanceof HTMLInputElement) {
          return el;
        }
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} 查找输入框失败:`, error);
    }
    return null;
  };

  const findKeywordTextarea = () => {
    try {
      for (const selector of TARGET_TEXTAREA_SELECTORS) {
        const el = document.querySelector(selector);
        if (el instanceof HTMLTextAreaElement) {
          return el;
        }
      }
    } catch (error) {
      console.error(`${LOG_PREFIX} 查找textarea失败:`, error);
    }
    return null;
  };

  const setupInputListener = () => {
    try {
      const inputEl = findKeywordInput();
      if (!inputEl) {
        console.log(`${LOG_PREFIX} 未找到百度关键词输入框，跳过输入框监听`);
        return false;
      }

      let lastValue = inputEl.value;
      inputEl.classList.add("baidu-input-logger-active");

      inputEl.addEventListener("input", (event) => {
        try {
          const value = event.target instanceof HTMLInputElement ? event.target.value : "";
          if (value === lastValue) {
            return;
          }
          lastValue = value;
          logData(LOG_TYPES.INPUT, value);
        } catch (error) {
          console.error(`${LOG_PREFIX} 输入框事件处理失败:`, error);
        }
      });

      console.log(`${LOG_PREFIX} 已开始监听输入框`);
      return true;
    } catch (error) {
      console.error(`${LOG_PREFIX} 设置输入框监听失败:`, error);
      return false;
    }
  };

  const setupTextareaListener = () => {
    try {
      const textareaEl = findKeywordTextarea();
      if (!textareaEl) {
        console.log(`${LOG_PREFIX} 未找到textarea元素，跳过textarea监听`);
        return false;
      }

      let lastValue = textareaEl.value;
      textareaEl.classList.add("baidu-textarea-logger-active");

      textareaEl.addEventListener("input", (event) => {
        try {
          const value = event.target instanceof HTMLTextAreaElement ? event.target.value : "";
          if (value === lastValue) {
            return;
          }
          lastValue = value;
          logData(LOG_TYPES.TEXTAREA, value);
        } catch (error) {
          console.error(`${LOG_PREFIX} textarea事件处理失败:`, error);
        }
      });

      console.log(`${LOG_PREFIX} 已开始监听textarea`);
      return true;
    } catch (error) {
      console.error(`${LOG_PREFIX} 设置textarea监听失败:`, error);
      return false;
    }
  };

  const setupHoverListener = () => {
    try {
      let hoverTimer = null;
      let currentHoveredLink = null;

      const handleMouseEnter = (event) => {
        try {
          const link = event.target.closest('a');
          if (!link || !link.href) {
            return;
          }

          clearTimeout(hoverTimer);
          currentHoveredLink = link;

          hoverTimer = setTimeout(() => {
            try {
              const linkText = link.textContent?.trim() || '';
              const linkHref = link.href;
              logData(LOG_TYPES.HOVER_LINK, linkText, {
                url: linkHref,
                hoverDuration: HOVER_DELAY
              });
            } catch (error) {
              console.error(`${LOG_PREFIX} hover链接处理失败:`, error);
            }
          }, HOVER_DELAY);
        } catch (error) {
          console.error(`${LOG_PREFIX} mouseenter事件处理失败:`, error);
        }
      };

      const handleMouseLeave = () => {
        try {
          clearTimeout(hoverTimer);
          currentHoveredLink = null;
        } catch (error) {
          console.error(`${LOG_PREFIX} mouseleave事件处理失败:`, error);
        }
      };

      document.addEventListener('mouseover', handleMouseEnter);
      document.addEventListener('mouseout', handleMouseLeave);

      console.log(`${LOG_PREFIX} 已开始监听链接hover`);
      return true;
    } catch (error) {
      console.error(`${LOG_PREFIX} 设置hover监听失败:`, error);
      return false;
    }
  };

  const setupReverseSelectionListener = () => {
    try {
      let lastSelectionText = '';

      const checkReverseSelection = () => {
        try {
          const selection = window.getSelection();
          if (!selection || selection.rangeCount === 0) {
            return;
          }

          const range = selection.getRangeAt(0);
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
            try {
              const position = anchorNode.compareDocumentPosition(focusNode);

              if (position & Node.DOCUMENT_POSITION_PRECEDING) {
                isReverseSelection = true;
              } else if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
                isReverseSelection = false;
              } else if (anchorNode === focusNode) {
                isReverseSelection = anchorOffset > focusOffset;
              }
            } catch (e) {
              console.warn(`${LOG_PREFIX} 比较文档位置失败:`, e);
              isReverseSelection = false;
            }
          }

          if (isReverseSelection && selectionText.length > 0) {
            lastSelectionText = selectionText;
            
            let startRect = { left: 0, top: 0, width: 0, height: 0 };
            try {
              startRect = range.getBoundingClientRect();
            } catch (e) {
              console.warn(`${LOG_PREFIX} 获取范围矩形失败:`, e);
            }
            
            logData(LOG_TYPES.REVERSE_SELECTION, selectionText, {
              startX: startRect.left,
              startY: startRect.top,
              width: startRect.width,
              height: startRect.height
            });
          }
        } catch (error) {
          console.error(`${LOG_PREFIX} 反选检测失败:`, error);
        }
      };

      document.addEventListener('mouseup', checkReverseSelection);
      document.addEventListener('selectionchange', checkReverseSelection);

      console.log(`${LOG_PREFIX} 已开始监听反选内容`);
      return true;
    } catch (error) {
      console.error(`${LOG_PREFIX} 设置反选监听失败:`, error);
      return false;
    }
  };

  const setupAllListeners = () => {
    console.log(`${LOG_PREFIX} 开始初始化所有监听器...`);
    
    const results = {
      input: false,
      textarea: false,
      hover: false,
      reverseSelection: false
    };

    try {
      results.input = setupInputListener();
    } catch (error) {
      console.error(`${LOG_PREFIX} 输入框监听器初始化失败:`, error);
    }

    try {
      results.textarea = setupTextareaListener();
    } catch (error) {
      console.error(`${LOG_PREFIX} textarea监听器初始化失败:`, error);
    }

    try {
      results.hover = setupHoverListener();
    } catch (error) {
      console.error(`${LOG_PREFIX} hover监听器初始化失败:`, error);
    }

    try {
      results.reverseSelection = setupReverseSelectionListener();
    } catch (error) {
      console.error(`${LOG_PREFIX} 反选监听器初始化失败:`, error);
    }

    console.log(`${LOG_PREFIX} 监听器初始化完成:`, results);
    return results.input || results.textarea || results.hover || results.reverseSelection;
  };

  console.log(`${LOG_PREFIX} 插件已加载，开始初始化...`);

  if (!setupAllListeners()) {
    console.log(`${LOG_PREFIX} 部分监听器未初始化，设置MutationObserver等待DOM变化...`);
    const observer = new MutationObserver(() => {
      if (setupAllListeners()) {
        console.log(`${LOG_PREFIX} 所有监听器已初始化，断开MutationObserver`);
        observer.disconnect();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }
})();