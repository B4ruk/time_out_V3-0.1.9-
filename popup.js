document.addEventListener('DOMContentLoaded', () => {
  const timeLimitEl = document.getElementById('timeLimit');
  const redirectUrlEl = document.getElementById('redirectUrl');
  const runOnEl = document.getElementById('runOn');
  const bgColorEl = document.getElementById('bgColor');
  const saveBtn = document.getElementById('saveBtn');
  const stopBtn = document.getElementById('stopBtn');

  // Preencher com valores salvos
  chrome.storage.local.get(
    ['timeLimit', 'redirectUrl', 'runOn', 'backgroundColor', 'enabled'],
    (data) => {
      if (data.timeLimit !== undefined) timeLimitEl.value = data.timeLimit;
      if (data.redirectUrl) redirectUrlEl.value = data.redirectUrl;
      if (data.runOn) runOnEl.value = data.runOn;
      if (data.backgroundColor) bgColorEl.value = data.backgroundColor;
    }
  );

  saveBtn.addEventListener('click', () => {
    const timeLimit = parseFloat(timeLimitEl.value);
    const redirectUrl = redirectUrlEl.value.trim();
    const runOn = runOnEl.value.trim();
    const backgroundColor = bgColorEl.value;

    if (isNaN(timeLimit) || timeLimit <= 0) {
      alert('Tempo inválido. Use um número maior que 0 (para teste use 0.1).');
      return;
    }
    if (!redirectUrl) {
      alert('Informe a URL de redirecionamento.');
      return;
    }

    chrome.storage.local.set(
      {
        timeLimit,
        redirectUrl,
        runOn,
        backgroundColor,
        enabled: true
      },
      () => {
        chrome.runtime.sendMessage({ action: 'applySettings' }, () => {
          alert('Configurações salvas e aplicadas.');
          window.close();
        });
      }
    );
  });

  stopBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'stop' }, () => {
      alert('Parado — todos os timers removidos.');
      window.close();
    });
  });
});