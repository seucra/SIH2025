/* ============================================
   KavachPay App Controller - Part 2
   Dashboard, Send Money, Security, Settings, Demo
   ============================================ */

// ── Dashboard ──
async function loadDashboard() {
  const user = await Storage.getUser('default');
  if (!user) return;

  // Header
  const headerName = document.getElementById('header-name');
  if (headerName) headerName.textContent = user.name.split(' ')[0];

  // Balance
  const balAmount = document.getElementById('balance-amount');
  if (balAmount) balAmount.textContent = `₹ ${user.balance.toLocaleString('en-IN')}`;

  const balAcct = document.getElementById('balance-account');
  if (balAcct) balAcct.textContent = `${user.bank} ${user.accountNumber}`;

  // Stats
  const stats = await Storage.getStats();

  const statBlocked = document.getElementById('stat-blocked');
  if (statBlocked) statBlocked.textContent = stats.blocked;

  const statTotal = document.getElementById('stat-total');
  if (statTotal) statTotal.textContent = stats.total;

  const statSafe = document.getElementById('stat-safe-pct');
  if (statSafe) {
    const pct = stats.total > 0 ? Math.round((stats.safe / stats.total) * 100) : 100;
    statSafe.textContent = pct + '%';
  }

  // Recent transactions
  const txList = document.getElementById('tx-list');
  if (txList) {
    const txs = await Storage.getRecentTransactions(5);
    txList.innerHTML = txs.map(tx => createTransactionItem(tx)).join('');

    // Bind click events
    txList.querySelectorAll('.transaction-item').forEach(item => {
      item.addEventListener('click', () => showTransactionDetail(item.dataset.txId));
    });
  }
}

function createTransactionItem(tx) {
  const icon = TransactionEngine.getTransactionIcon(tx.note);
  const amount = TransactionEngine.formatAmount(tx.amount, tx.type);
  const date = TransactionEngine.formatDate(tx.timestamp);
  const emoji = FraudEngine.getRiskEmoji(tx.riskScore);

  return `
    <div class="transaction-item" data-tx-id="${tx.id}">
      <div class="tx-icon">${icon}</div>
      <div class="tx-info">
        <div class="tx-name">${tx.type === 'credit' ? tx.sender : tx.recipient}</div>
        <div class="tx-note">${tx.note || date}</div>
      </div>
      <div class="tx-right">
        <div class="tx-amount ${tx.type}">${amount}</div>
        ${tx.riskScore > 0 ? `<div class="tx-risk ${tx.riskLevel}">${emoji} ${tx.riskScore}</div>` : ''}
      </div>
    </div>
  `;
}

async function showTransactionDetail(txId) {
  const tx = await Storage.getTransaction(txId);
  if (!tx) return;

  const modal = document.getElementById('detail-modal');
  if (!modal) return;

  const statusIcon = tx.status === 'successful' ? '✅' : tx.status === 'blocked' ? '🚫' : '⏳';
  const statusText = I18n.t(tx.status);
  const amount = `₹ ${tx.amount.toLocaleString('en-IN')}`;

  document.getElementById('detail-status-icon').textContent = statusIcon;
  document.getElementById('detail-amount-value').textContent = amount;
  document.getElementById('detail-status-val').textContent = statusText;
  document.getElementById('detail-from-val').textContent = tx.sender;
  document.getElementById('detail-to-val').textContent = tx.recipient;
  document.getElementById('detail-date-val').textContent = TransactionEngine.formatDate(tx.timestamp);
  document.getElementById('detail-risk-val').textContent = `${FraudEngine.getRiskEmoji(tx.riskScore)} ${tx.riskScore}/100 — ${FraudEngine.getRiskLabel(tx.riskScore)}`;
  document.getElementById('detail-hash-val').textContent = tx.hash;
  document.getElementById('detail-code-val').textContent = tx.verificationCode;

  modal.classList.add('active');
}

// ── Send Money ──
function loadSendMoney() {
  const recipientInput = document.getElementById('send-recipient');
  const amountInput = document.getElementById('send-amount');
  const noteInput = document.getElementById('send-note');
  if (recipientInput) recipientInput.value = '';
  if (amountInput) amountInput.value = '';
  if (noteInput) noteInput.value = '';
  resetRiskGauge();
}

function updateLiveRisk() {
  const amount = parseFloat(document.getElementById('send-amount')?.value) || 0;
  const recipient = document.getElementById('send-recipient')?.value || '';

  if (amount <= 0) {
    resetRiskGauge();
    return;
  }

  // Run analysis with current profile
  Storage.getProfile('default').then(profile => {
    if (!profile) profile = FraudEngine.getDefaultProfile();

    const analysis = FraudEngine.analyzeTransaction({
      amount, recipient, timestamp: Date.now()
    }, profile);

    updateRiskDisplay(analysis);
  });
}

function updateRiskDisplay(analysis) {
  const gauge = document.getElementById('risk-gauge-fill');
  const value = document.getElementById('risk-gauge-value');
  const label = document.getElementById('risk-gauge-label');
  const card = document.getElementById('risk-assessment');
  const factorsEl = document.getElementById('risk-factors');
  const sendBtn = document.getElementById('send-btn');

  if (!gauge || !value) return;

  // Update gauge
  const offset = 283 - (283 * analysis.score / 100);
  gauge.style.strokeDashoffset = offset;
  gauge.style.stroke = FraudEngine.getRiskColor(analysis.score);

  value.textContent = analysis.score;
  value.style.color = FraudEngine.getRiskColor(analysis.score);

  if (label) {
    label.textContent = FraudEngine.getRiskLabel(analysis.score);
    label.style.color = FraudEngine.getRiskColor(analysis.score);
  }

  // Update card border
  if (card) {
    card.className = 'risk-assessment ' + analysis.riskLevel;
  }

  // Update factors
  if (factorsEl) {
    if (analysis.flags.length === 0) {
      factorsEl.innerHTML = `<div class="risk-factor safe"><span class="risk-factor-icon">✅</span><span class="risk-factor-text">${I18n.t('lowRiskDesc')}</span></div>`;
    } else {
      factorsEl.innerHTML = analysis.flags.map(f => `
        <div class="risk-factor ${analysis.riskLevel}">
          <span class="risk-factor-icon">${FraudEngine.getRiskEmoji(f.score)}</span>
          <span class="risk-factor-text">${I18n.t(f.label)}: ${f.detail}</span>
          <span class="risk-factor-score">+${f.score}</span>
        </div>
      `).join('');
    }
  }

  // Update button state
  if (sendBtn) {
    sendBtn.disabled = false;
    if (analysis.recommendation === 'block') {
      sendBtn.textContent = '🚨 ' + I18n.t('riskBlocked');
      sendBtn.className = 'btn btn-danger btn-block';
    } else if (analysis.recommendation === 'review') {
      sendBtn.textContent = '⚠️ ' + I18n.t('confirmTransaction');
      sendBtn.className = 'btn btn-outline btn-block';
      sendBtn.style.borderColor = 'var(--risk-warning)';
      sendBtn.style.color = 'var(--amber-900)';
    } else {
      sendBtn.textContent = I18n.t('sendNow');
      sendBtn.className = 'btn btn-primary btn-block';
      sendBtn.style.borderColor = '';
      sendBtn.style.color = '';
    }
  }
}

function resetRiskGauge() {
  const gauge = document.getElementById('risk-gauge-fill');
  const value = document.getElementById('risk-gauge-value');
  const label = document.getElementById('risk-gauge-label');
  const card = document.getElementById('risk-assessment');
  const factorsEl = document.getElementById('risk-factors');

  if (gauge) { gauge.style.strokeDashoffset = 283; gauge.style.stroke = 'var(--risk-safe)'; }
  if (value) { value.textContent = '0'; value.style.color = 'var(--risk-safe)'; }
  if (label) { label.textContent = I18n.t('riskSafe'); label.style.color = 'var(--risk-safe)'; }
  if (card) card.className = 'risk-assessment';
  if (factorsEl) factorsEl.innerHTML = `<div class="risk-factor safe"><span class="risk-factor-icon">✅</span><span class="risk-factor-text">${I18n.t('lowRiskDesc')}</span></div>`;
}

async function handleSendMoney() {
  const recipient = document.getElementById('send-recipient')?.value?.trim();
  const amount = parseFloat(document.getElementById('send-amount')?.value);
  const note = document.getElementById('send-note')?.value?.trim() || '';

  if (!recipient || !amount || amount <= 0) {
    App.showToast('❌', 'Please fill in recipient and amount', 'error');
    return;
  }

  const { transaction, analysis } = await TransactionEngine.createTransaction({
    amount, recipient, note, type: 'debit'
  });

  window._pendingTx = transaction;

  if (analysis.recommendation === 'block') {
    showFraudAlert(transaction, analysis);
  } else if (analysis.recommendation === 'review') {
    showConfirmModal(transaction, analysis);
  } else {
    await completeTransaction(transaction, 'approve');
  }
}

async function completeTransaction(tx, action) {
  const processed = await TransactionEngine.processTransaction(tx, action);

  if (action === 'approve') {
    showSuccessModal(processed);
  } else {
    App.showToast('🚫', I18n.t('transactionBlocked'), 'error');
    closeAllModals();
  }

  loadDashboard();
}

// ── Fraud Alert ──
function showFraudAlert(tx, analysis) {
  const modal = document.getElementById('fraud-modal');
  if (!modal) return;

  document.getElementById('fraud-score-value').textContent = `Risk Score: ${analysis.score}/100`;

  const flagsEl = document.getElementById('fraud-flags');
  if (flagsEl) {
    flagsEl.innerHTML = analysis.flags.map(f =>
      `<div class="risk-factor danger"><span class="risk-factor-icon">🚨</span><span class="risk-factor-text">${f.detail}</span></div>`
    ).join('');
  }

  modal.classList.add('active');

  // Auto-block timer
  let countdown = 15;
  const timerEl = document.getElementById('fraud-timer-value');
  if (window._fraudTimer) clearInterval(window._fraudTimer);
  window._fraudTimer = setInterval(() => {
    countdown--;
    if (timerEl) timerEl.textContent = `${I18n.t('autoBlockIn')} ${countdown}s`;
    if (countdown <= 0) {
      clearInterval(window._fraudTimer);
      handleFraudBlock();
    }
  }, 1000);
}

async function handleFraudBlock() {
  if (window._fraudTimer) clearInterval(window._fraudTimer);
  if (window._pendingTx) {
    await completeTransaction(window._pendingTx, 'block');
  }
  closeAllModals();
}

async function handleFraudVerify() {
  if (window._fraudTimer) clearInterval(window._fraudTimer);
  closeAllModals();
  if (window._pendingTx) {
    await completeTransaction(window._pendingTx, 'approve');
  }
}

// ── Confirm Modal (medium risk) ──
function showConfirmModal(tx, analysis) {
  const modal = document.getElementById('confirm-modal');
  if (modal) modal.classList.add('active');
}

function handleConfirmCancel() {
  closeAllModals();
  if (window._pendingTx) {
    completeTransaction(window._pendingTx, 'block');
  }
}

async function handleConfirmProceed() {
  closeAllModals();
  if (window._pendingTx) {
    await completeTransaction(window._pendingTx, 'approve');
  }
}

// ── Success Modal ──
function showSuccessModal(tx) {
  const modal = document.getElementById('success-modal');
  if (!modal) return;

  document.getElementById('success-amount-val').textContent = `₹ ${tx.amount.toLocaleString('en-IN')}`;
  document.getElementById('success-recipient-val').textContent = tx.recipient;
  document.getElementById('success-code-val').textContent = tx.verificationCode;

  modal.classList.add('active');
}

function closeAllModals() {
  document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('active'));
}

// ── Security Center ──
async function loadSecurityCenter() {
  const stats = await Storage.getStats();

  // Score
  const scoreEl = document.getElementById('security-score-num');
  if (scoreEl) {
    const score = stats.total > 0 ? Math.round(((stats.safe) / stats.total) * 100) : 100;
    scoreEl.textContent = score;

    const scoreGauge = document.getElementById('security-gauge-fill');
    if (scoreGauge) {
      const offset = 440 - (440 * score / 100);
      scoreGauge.style.strokeDashoffset = offset;
    }
  }

  // Breakdown
  const safeEl = document.getElementById('breakdown-safe');
  const flaggedEl = document.getElementById('breakdown-flagged');
  const blockedEl = document.getElementById('breakdown-blocked');
  if (safeEl) safeEl.textContent = stats.safe;
  if (flaggedEl) flaggedEl.textContent = stats.flagged;
  if (blockedEl) blockedEl.textContent = stats.blocked;

  // Alerts
  const alertList = document.getElementById('alert-list');
  if (alertList) {
    const alerts = await Storage.getRecentAlerts(5);
    if (alerts.length === 0) {
      alertList.innerHTML = `<div class="empty-state"><div class="empty-icon">🛡️</div><div class="empty-text">${I18n.t('noTransactions')}</div></div>`;
    } else {
      alertList.innerHTML = alerts.map(a => {
        const icon = a.type === 'blocked' ? '🚫' : a.type === 'lockout' ? '🔒' : '⚠️';
        const title = a.type === 'lockout' ? 'Brute Force Attempt' : `₹${a.amount?.toLocaleString('en-IN')} to ${a.recipient}`;
        return `
          <div class="alert-item">
            <div class="alert-icon ${a.type}">${icon}</div>
            <div class="alert-info">
              <div class="alert-title-text">${title}</div>
              <div class="alert-time">${TransactionEngine.formatDate(a.timestamp)}</div>
            </div>
          </div>
        `;
      }).join('');
    }
  }
}

async function runEncryptionDemo() {
  const input = document.getElementById('encrypt-input');
  const text = input?.value || 'Transaction: ₹2,500 to Priya Sharma';
  if (input && !input.value) input.value = text;

  const plainEl = document.getElementById('enc-plain');
  const cipherEl = document.getElementById('enc-cipher');
  const decryptedEl = document.getElementById('enc-decrypted');
  const metaEl = document.getElementById('enc-meta');

  if (plainEl) plainEl.textContent = text;
  if (cipherEl) cipherEl.textContent = 'Encrypting...';
  if (decryptedEl) decryptedEl.textContent = '...';

  try {
    const result = await CryptoEngine.demoEncrypt(text);

    setTimeout(() => {
      if (cipherEl) cipherEl.textContent = result.encrypted;
    }, 500);

    setTimeout(() => {
      if (decryptedEl) decryptedEl.textContent = result.decrypted;
    }, 1200);

    setTimeout(() => {
      if (metaEl) {
        metaEl.innerHTML = `
          <div class="meta-item">Algorithm<br><span class="meta-value">${result.algorithm}</span></div>
          <div class="meta-item">Key Derivation<br><span class="meta-value">${result.keyDerivation}</span></div>
          <div class="meta-item">Encrypt Time<br><span class="meta-value">${result.encryptTime}ms</span></div>
          <div class="meta-item">Decrypt Time<br><span class="meta-value">${result.decryptTime}ms</span></div>
        `;
      }
    }, 1200);
  } catch (e) {
    if (cipherEl) cipherEl.textContent = 'Error: ' + e.message;
  }
}

// ── Settings ──
function loadSettings() {
  const lang = I18n.getCurrentLanguage();
  document.getElementById('lang-en')?.classList.toggle('active', lang === 'en');
  document.getElementById('lang-hi')?.classList.toggle('active', lang === 'hi');
}

// ── Demo Controls ──
function toggleDemoPanel() {
  const panel = document.getElementById('demo-panel');
  const fab = document.getElementById('demo-fab');
  if (!panel) return;

  window._demoOpen = !window._demoOpen;
  panel.classList.toggle('visible', window._demoOpen);
  fab.classList.toggle('rotated', window._demoOpen);
}

function closeDemoPanel() {
  const panel = document.getElementById('demo-panel');
  const fab = document.getElementById('demo-fab');
  if (panel) panel.classList.remove('visible');
  if (fab) fab.classList.remove('rotated');
  window._demoOpen = false;
}

async function simulateTransaction(type) {
  closeDemoPanel();
  App.showTab('send');

  const simTx = FraudEngine.getSimulatedTransaction(type);
  if (!simTx) return;

  const recipientInput = document.getElementById('send-recipient');
  const amountInput = document.getElementById('send-amount');
  const noteInput = document.getElementById('send-note');

  if (recipientInput) recipientInput.value = simTx.recipient;
  if (amountInput) amountInput.value = simTx.amount;
  if (noteInput) noteInput.value = simTx.note;

  updateLiveRisk();

  // Auto-submit after a delay
  setTimeout(() => handleSendMoney(), 1500);
}

function toggleOffline() {
  window._isOffline = !window._isOffline;
  const badge = document.getElementById('offline-badge');
  if (badge) badge.classList.toggle('visible', window._isOffline);
  App.showToast(
    window._isOffline ? '📡' : '✅',
    window._isOffline ? I18n.t('offline') : I18n.t('online'),
    window._isOffline ? 'error' : 'success'
  );
  closeDemoPanel();
}

async function resetDemo() {
  await Storage.resetAll();
  Auth.logout();
  Auth.resetPinSetup();
  App.showScreen('splash');
  setTimeout(() => App.showScreen('pin-setup'), 1500);
  closeDemoPanel();
}

// ── Update all translatable text ──
function updateAllText() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    el.textContent = I18n.t(key);
  });
  // Reload current tab
  if (typeof loadDashboard === 'function') loadDashboard();
}
