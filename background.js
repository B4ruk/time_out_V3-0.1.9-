const DEBUG = true;

function log(...args) {
  if (DEBUG) console.log('[limite-tempo]', ...args);
}

function getSettings() {
  return new Promise((resolve) =>
    chrome.storage.local.get(
      ['timeLimit', 'redirectUrl', 'runOn', 'backgroundColor', 'enabled'],
      resolve
    )
  );
}

function urlMatchesPattern(url = '', pattern = '') {
  if (!pattern) return true;
  pattern = pattern.trim();
  if (pattern.includes('*')) {
    // converte wildcard em regex (escapa chars especiais primeiro)
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
    const regexStr = '^' + escaped.replace(/\*/g, '.*') + '$';
    try {
      const re = new RegExp(regexStr);
      return re.test(url);
    } catch (e) {
      // fallback mais simples
      return url.includes(pattern.replace(/\*/g, ''));
    }
  } else {
    return url.includes(pattern);
  }
}

function scheduleAlarmForTab(tabId, minutes) {
  const name = `timeout-${tabId}`;
  chrome.alarms.clear(name, () => {
    chrome.alarms.create(name, { delayInMinutes: Number(minutes) });
    log('alarm created', name, `delay=${minutes}min`);
  });
}

function clearAlarmForTab(tabId) {
  const name = `timeout-${tabId}`;
  chrome.alarms.clear(name, (wasCleared) => {
    if (wasCleared) log('cleared alarm', name);
  });
}

function applyBackgroundToTab(tabId, color) {
  try {
    chrome.tabs.sendMessage(tabId, { action: 'setBackground', color }, (resp) => {
      if (chrome.runtime.lastError) {
        // páginas especiais podem rejeitar mensagens; ignoramos
        // log('sendMessage error', chrome.runtime.lastError.message);
      }
    });
  } catch (e) {}
}

function clearBackgroundFromTab(tabId) {
  try {
    chrome.tabs.sendMessage(tabId, { action: 'clearBackground' }, () => {});
  } catch (e) {}
}

async function handleTab(tab) {
  if (!tab || !tab.id || !tab.url) return;
  const s = await getSettings();
  if (!s.enabled) {
    clearAlarmForTab(tab.id);
    clearBackgroundFromTab(tab.id);
    return;
  }

  const timeLimit = Number(s.timeLimit) || 1;
  const redirectUrl = s.redirectUrl || 'https://royalciclo.com.br';
  const runOn = s.runOn || '';
  const bgColor = s.backgroundColor || '';

  if (urlMatchesPattern(tab.url, runOn)) {
    log('match', tab.id, tab.url);
    applyBackgroundToTab(tab.id, bgColor);
    scheduleAlarmForTab(tab.id, timeLimit);
  } else {
    clearAlarmForTab(tab.id);
    clearBackgroundFromTab(tab.id);
  }
}

// listeners
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo && changeInfo.status === 'complete') {
    // às vezes 'tab' não tem URL completo, então buscamos
    chrome.tabs.get(tabId, (t) => {
      if (chrome.runtime.lastError || !t) return;
      handleTab(t);
    });
  }
});

chrome.tabs.onActivated.addListener((activeInfo) => {
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (chrome.runtime.lastError || !tab) return;
    handleTab(tab);
  });
});

chrome.tabs.onRemoved.addListener((tabId) => {
  clearAlarmForTab(tabId);
});

// alarm fired -> redirect quando necessário
chrome.alarms.onAlarm.addListener((alarm) => {
  if (!alarm.name || !alarm.name.startsWith('timeout-')) return;
  const parts = alarm.name.split('-');
  const tabId = Number(parts[1]);
  log('alarm fired for', alarm.name);
  chrome.tabs.get(tabId, (tab) => {
    if (chrome.runtime.lastError || !tab) {
      log('tab missing or closed', tabId);
      return;
    }
    getSettings().then((s) => {
      const runOn = s.runOn || '';
      const redirectUrl = s.redirectUrl || 'https://royalciclo.com.br';
      if (urlMatchesPattern(tab.url, runOn)) {
        log('redirecting tab', tabId, 'to', redirectUrl);
        chrome.tabs.update(tabId, { url: redirectUrl });
      } else {
        log('on alarm but url no longer matches', tab.url);
      }
      clearAlarmForTab(tabId);
    });
  });
});

// mensagens da popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.action) {
    sendResponse({ error: 'no action' });
    return;
  }

  if (message.action === 'applySettings') {
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((t) => handleTab(t));
      sendResponse({ status: 'applied' });
    });
    return true; // resposta async
  } else if (message.action === 'stop') {
    chrome.alarms.getAll((alarms) => {
      alarms.forEach((a) => {
        if (a.name && a.name.startsWith('timeout-')) chrome.alarms.clear(a.name);
      });
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach((t) => clearBackgroundFromTab(t.id));
        chrome.storage.local.set({ enabled: false }, () => {
          sendResponse({ status: 'stopped' });
        });
      });
    });
    return true;
  } else {
    sendResponse({ error: 'unknown action' });
  }
});
