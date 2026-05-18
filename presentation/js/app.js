/* ============================================
   KavachPay Main App Controller - Part 1
   Initialization, routing, auth screens
   ============================================ */

const App = (() => {
  let currentScreen = 'splash';
  let currentTab = 'dashboard';
  let pinInput = '';
  let otpTimer = null;
  let fraudTimer = null;
  let isOffline = false;
  let balanceHidden = false;
  let demoOpen = false;
  let pendingTransaction = null;

  // ── Initialize App ──
  async function init() {
    I18n.initLanguage();
    await Storage.init();
    showScreen('splash');

    // After splash, check auth state
    setTimeout(async () => {
      const hasPin = await Auth.hasPinSet();
      if (hasPin) {
        showScreen('pin-login');
      } else {
        showScreen('pin-setup');
      }
    }, 2200);

    // Listen for events
    window.addEventListener('languageChanged', () => updateAllText());
    window.addEventListener('sessionExpired', () => {
      showScreen('pin-login');
      showToast('Session expired', 'Please login again', 'error');
    });

    // Record activity
    document.addEventListener('touchstart', () => Auth.recordActivity(), { passive: true });
    document.addEventListener('click', () => Auth.recordActivity());

    bindEvents();
  }

  // ── Screen Management ──
  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(`screen-${name}`);
    if (screen) {
      screen.classList.add('active');
      currentScreen = name;
    }

    // Show/hide main app chrome
    const isMainApp = name === 'main';
    document.getElementById('app-header').style.display = isMainApp ? 'flex' : 'none';
    document.getElementById('bottom-nav').style.display = isMainApp ? 'flex' : 'none';
    document.getElementById('demo-fab').style.display = isMainApp ? 'flex' : 'none';

    if (isMainApp) {
      loadDashboard();
    }
  }

  // ── Tab Management ──
  function showTab(tabName) {
    currentTab = tabName;
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    const tab = document.getElementById(`tab-${tabName}`);
    if (tab) tab.classList.add('active');

    const navItem = document.querySelector(`[data-tab="${tabName}"]`);
    if (navItem) navItem.classList.add('active');

    // Load tab content
    switch(tabName) {
      case 'dashboard': loadDashboard(); break;
      case 'send': loadSendMoney(); break;
      case 'security': loadSecurityCenter(); break;
      case 'settings': loadSettings(); break;
    }
  }

  // ── Event Binding ──
  function bindEvents() {
    // PIN keypad
    document.querySelectorAll('.pin-key').forEach(key => {
      key.addEventListener('click', () => handlePinKey(key.dataset.key));
    });

    // OTP inputs
    document.querySelectorAll('.otp-digit').forEach((input, i) => {
      input.addEventListener('input', (e) => handleOtpInput(e, i));
      input.addEventListener('keydown', (e) => handleOtpKeydown(e, i));
    });

    // OTP verification
    const verifyBtn = document.getElementById('otp-verify-btn');
    if (verifyBtn) verifyBtn.addEventListener('click', handleOtpVerify);

    // OTP resend
    const resendBtn = document.getElementById('otp-resend-btn');
    if (resendBtn) resendBtn.addEventListener('click', handleOtpResend);

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => showTab(item.dataset.tab));
    });

    // Balance toggle
    const balToggle = document.getElementById('balance-toggle');
    if (balToggle) balToggle.addEventListener('click', toggleBalance);

    // Send money form
    const sendBtn = document.getElementById('send-btn');
    if (sendBtn) sendBtn.addEventListener('click', handleSendMoney);

    const amountInput = document.getElementById('send-amount');
    if (amountInput) amountInput.addEventListener('input', updateLiveRisk);

    const recipientInput = document.getElementById('send-recipient');
    if (recipientInput) recipientInput.addEventListener('input', updateLiveRisk);

    // Demo controls
    const demoFab = document.getElementById('demo-fab');
    if (demoFab) demoFab.addEventListener('click', toggleDemoPanel);

    document.getElementById('demo-safe')?.addEventListener('click', () => simulateTransaction('safe'));
    document.getElementById('demo-suspicious')?.addEventListener('click', () => simulateTransaction('suspicious'));
    document.getElementById('demo-fraud')?.addEventListener('click', () => simulateTransaction('fraud'));
    document.getElementById('demo-offline')?.addEventListener('click', toggleOffline);
    document.getElementById('demo-encryption')?.addEventListener('click', () => {
      showTab('security');
      closeDemoPanel();
      runEncryptionDemo();
    });
    document.getElementById('demo-reset')?.addEventListener('click', resetDemo);

    // Modal close handlers
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });

    // Fraud modal buttons
    document.getElementById('fraud-block-btn')?.addEventListener('click', handleFraudBlock);
    document.getElementById('fraud-verify-btn')?.addEventListener('click', handleFraudVerify);

    // Confirm modal buttons
    document.getElementById('confirm-cancel-btn')?.addEventListener('click', handleConfirmCancel);
    document.getElementById('confirm-proceed-btn')?.addEventListener('click', handleConfirmProceed);

    // Success modal done
    document.getElementById('success-done-btn')?.addEventListener('click', () => {
      closeAllModals();
      showTab('dashboard');
    });

    // Detail modal close
    document.getElementById('detail-close-btn')?.addEventListener('click', closeAllModals);

    // Encryption demo button
    document.getElementById('encrypt-btn')?.addEventListener('click', runEncryptionDemo);

    // Settings
    document.getElementById('lang-en')?.addEventListener('click', () => {
      I18n.setLanguage('en');
      document.getElementById('lang-en').classList.add('active');
      document.getElementById('lang-hi').classList.remove('active');
    });
    document.getElementById('lang-hi')?.addEventListener('click', () => {
      I18n.setLanguage('hi');
      document.getElementById('lang-hi').classList.add('active');
      document.getElementById('lang-en').classList.remove('active');
    });

    document.getElementById('settings-logout')?.addEventListener('click', () => {
      Auth.logout();
      showScreen('pin-login');
      pinInput = '';
      updatePinDots('pin-login');
    });
  }

  // ── PIN Handling ──
  function handlePinKey(key) {
    if (!key) return;
    const screenType = currentScreen === 'pin-setup' ? 'pin-setup' : 'pin-login';

    if (key === 'backspace') {
      pinInput = pinInput.slice(0, -1);
      updatePinDots(screenType);
      return;
    }

    if (key === 'forgot') return;

    if (pinInput.length >= 4) return;
    pinInput += key;
    updatePinDots(screenType);

    if (pinInput.length === 4) {
      setTimeout(() => processPin(screenType), 200);
    }
  }

  function updatePinDots(screenType) {
    const dotsContainer = document.getElementById(`${screenType}-dots`);
    if (!dotsContainer) return;
    const dots = dotsContainer.querySelectorAll('.pin-dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('filled', i < pinInput.length);
      dot.classList.remove('error');
    });
  }

  async function processPin(screenType) {
    if (screenType === 'pin-setup') {
      const result = await Auth.setupPin(pinInput);
      pinInput = '';

      if (result.status === 'confirm') {
        document.getElementById('pin-setup-title').textContent = I18n.t('confirmPin');
        document.getElementById('pin-setup-subtitle').textContent = '••••';
        updatePinDots('pin-setup');
      } else if (result.status === 'mismatch') {
        showPinError('pin-setup', I18n.t('pinMismatch'));
        document.getElementById('pin-setup-title').textContent = I18n.t('createPin');
        document.getElementById('pin-setup-subtitle').textContent = '';
      } else if (result.status === 'success') {
        showScreen('main');
      }
    } else {
      const result = await Auth.verifyPin(pinInput);
      pinInput = '';

      if (result.status === 'success') {
        // Show OTP screen
        showScreen('otp');
        startOTP();
      } else if (result.status === 'wrong') {
        showPinError('pin-login', `${I18n.t('wrongPin')} (${result.attemptsLeft} ${I18n.t('attemptsLeft')})`);
      } else if (result.status === 'locked') {
        showPinError('pin-login', I18n.t('accountLocked'));
      }
    }
  }

  function showPinError(screenType, message) {
    const errorEl = document.getElementById(`${screenType}-error`);
    if (errorEl) errorEl.textContent = message;

    const dotsContainer = document.getElementById(`${screenType}-dots`);
    if (dotsContainer) {
      dotsContainer.querySelectorAll('.pin-dot').forEach(d => d.classList.add('error'));
      dotsContainer.classList.add('pin-shake');
      setTimeout(() => {
        dotsContainer.querySelectorAll('.pin-dot').forEach(d => {
          d.classList.remove('error');
          d.classList.remove('filled');
        });
        dotsContainer.classList.remove('pin-shake');
      }, 500);
    }

    setTimeout(() => {
      if (errorEl) errorEl.textContent = '';
    }, 3000);
  }

  // ── OTP Handling ──
  function startOTP() {
    const otp = Auth.generateOTP();
    clearOtpInputs();

    // Show OTP in toast (simulating SMS)
    setTimeout(() => {
      showToast('📱 ' + I18n.t('otpNotification'), otp, 'otp', 8000);
    }, 500);

    startOtpTimer();
  }

  function startOtpTimer() {
    if (otpTimer) clearInterval(otpTimer);
    const resendBtn = document.getElementById('otp-resend-btn');
    if (resendBtn) resendBtn.disabled = true;

    otpTimer = setInterval(() => {
      const remaining = Auth.getOTPTimeRemaining();
      const timerEl = document.getElementById('otp-timer-text');
      const fillEl = document.getElementById('otp-timer-fill');

      if (timerEl) timerEl.textContent = `${remaining}s`;
      if (fillEl) fillEl.style.width = `${(remaining / 60) * 100}%`;

      if (remaining <= 0) {
        clearInterval(otpTimer);
        if (resendBtn) resendBtn.disabled = false;
      }
    }, 1000);
  }

  function clearOtpInputs() {
    document.querySelectorAll('.otp-digit').forEach(d => d.value = '');
    const first = document.querySelector('.otp-digit');
    if (first) first.focus();
  }

  function handleOtpInput(e, index) {
    const val = e.target.value.replace(/\D/g, '');
    e.target.value = val.slice(-1);
    if (val && index < 5) {
      const next = document.querySelectorAll('.otp-digit')[index + 1];
      if (next) next.focus();
    }
    checkOtpComplete();
  }

  function handleOtpKeydown(e, index) {
    if (e.key === 'Backspace' && !e.target.value && index > 0) {
      const prev = document.querySelectorAll('.otp-digit')[index - 1];
      if (prev) { prev.focus(); prev.value = ''; }
    }
  }

  function checkOtpComplete() {
    const digits = document.querySelectorAll('.otp-digit');
    const full = Array.from(digits).every(d => d.value);
    const verifyBtn = document.getElementById('otp-verify-btn');
    if (verifyBtn) verifyBtn.disabled = !full;
  }

  function handleOtpVerify() {
    const digits = document.querySelectorAll('.otp-digit');
    const otp = Array.from(digits).map(d => d.value).join('');
    const result = Auth.verifyOTP(otp);

    if (result.status === 'success') {
      if (otpTimer) clearInterval(otpTimer);
      showScreen('main');
      showToast('✅', I18n.t('greeting') + '!', 'success');
    } else {
      const errorEl = document.getElementById('otp-error');
      if (errorEl) errorEl.textContent = result.message;
      clearOtpInputs();
    }
  }

  function handleOtpResend() {
    startOTP();
    const errorEl = document.getElementById('otp-error');
    if (errorEl) errorEl.textContent = '';
  }

  // ── Toast ──
  function showToast(title, message, type = 'success', duration = 4000) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.className = `toast toast-${type} visible`;
    toast.querySelector('.toast-title').textContent = title;
    toast.querySelector('.toast-message').textContent = message;

    setTimeout(() => {
      toast.classList.add('hiding');
      setTimeout(() => {
        toast.classList.remove('visible', 'hiding');
      }, 300);
    }, duration);
  }

  // ── Balance Toggle ──
  function toggleBalance() {
    balanceHidden = !balanceHidden;
    const amountEl = document.getElementById('balance-amount');
    const toggleBtn = document.getElementById('balance-toggle');
    if (amountEl) {
      if (balanceHidden) {
        amountEl.dataset.actual = amountEl.textContent;
        amountEl.textContent = '₹ ••,•••';
        toggleBtn.textContent = '👁 ' + I18n.t('showBalance');
      } else {
        amountEl.textContent = amountEl.dataset.actual;
        toggleBtn.textContent = '🙈 ' + I18n.t('hideBalance');
      }
    }
  }

  return {
    init, showScreen, showTab, showToast
  };
})();

// Boot the app
document.addEventListener('DOMContentLoaded', () => App.init());
