(function () {
  let previousBg = '';

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (!message || !message.action) return;

    if (message.action === 'setBackground') {
      try {
        previousBg = document.documentElement.style.backgroundColor || '';
        document.documentElement.style.backgroundColor = message.color || '';
        sendResponse({ status: 'ok' });
      } catch (e) {
        sendResponse({ status: 'error', error: e.message });
      }
    } else if (message.action === 'clearBackground') {
      try {
        document.documentElement.style.backgroundColor = previousBg || '';
        previousBg = '';
        sendResponse({ status: 'ok' });
      } catch (e) {
        sendResponse({ status: 'error', error: e.message });
      }
    }
  });
})();