/* ============================================
   KavachPay Authentication Module
   PIN + OTP + Session Management
   ============================================ */

const Auth = (() => {
  const MAX_ATTEMPTS = 3;
  const LOCKOUT_DURATION = 30000; // 30 seconds
  const SESSION_TIMEOUT = 5 * 60 * 1000; // 5 minutes
  const OTP_VALIDITY = 60000; // 60 seconds

  let state = {
    failedAttempts: 0,
    lockoutUntil: 0,
    currentOTP: null,
    otpExpiry: 0,
    sessionStart: 0,
    lastActivity: 0,
    isAuthenticated: false,
    pinSetupStep: 'create', // 'create' | 'confirm'
    tempPin: ''
  };

  let activityTimer = null;

  // ── Check if user has PIN set ──
  async function hasPinSet() {
    const user = await Storage.getUser('default');
    return !!(user && user.pinHash);
  }

  // ── Set up new PIN ──
  async function setupPin(pin) {
    if (state.pinSetupStep === 'create') {
      state.tempPin = pin;
      state.pinSetupStep = 'confirm';
      return { status: 'confirm', message: 'confirmPin' };
    }

    // Confirm step
    if (pin !== state.tempPin) {
      state.pinSetupStep = 'create';
      state.tempPin = '';
      return { status: 'mismatch', message: 'pinMismatch' };
    }

    // PINs match — hash and store
    const { hash, salt } = await CryptoEngine.hashPin(pin);

    let user = await Storage.getUser('default');
    if (!user) {
      // Create new user with demo data
      const demoData = TransactionEngine.generateDemoData();
      user = demoData.user;

      // Save all demo data
      for (const tx of demoData.transactions) {
        await Storage.saveTransaction(tx);
      }
      await Storage.saveProfile(demoData.profile);
      for (const alert of demoData.alerts) {
        await Storage.saveAlert(alert);
      }
    }

    user.pinHash = hash;
    user.pinSalt = salt;
    await Storage.saveUser(user);

    state.pinSetupStep = 'create';
    state.tempPin = '';
    state.isAuthenticated = true;
    state.sessionStart = Date.now();
    state.lastActivity = Date.now();

    return { status: 'success', message: 'PIN created successfully' };
  }

  // ── Verify PIN ──
  async function verifyPin(pin) {
    // Check lockout
    if (isLockedOut()) {
      const remaining = Math.ceil((state.lockoutUntil - Date.now()) / 1000);
      return {
        status: 'locked',
        message: 'accountLocked',
        remainingSeconds: remaining
      };
    }

    const user = await Storage.getUser('default');
    if (!user || !user.pinHash) {
      return { status: 'error', message: 'No PIN set' };
    }

    const isValid = await CryptoEngine.verifyPin(pin, user.pinHash, user.pinSalt);

    if (isValid) {
      state.failedAttempts = 0;
      return { status: 'success' };
    }

    state.failedAttempts++;
    const attemptsLeft = MAX_ATTEMPTS - state.failedAttempts;

    if (state.failedAttempts >= MAX_ATTEMPTS) {
      state.lockoutUntil = Date.now() + LOCKOUT_DURATION;
      state.failedAttempts = 0;

      // Log the lockout as an alert
      await Storage.saveAlert({
        id: 'alert_lockout_' + Date.now(),
        type: 'lockout',
        riskScore: 80,
        riskLevel: 'danger',
        amount: 0,
        recipient: '',
        flags: [{ label: 'Brute Force Attempt', detail: `${MAX_ATTEMPTS} failed PIN attempts` }],
        timestamp: Date.now()
      });

      return { status: 'locked', message: 'accountLocked', remainingSeconds: LOCKOUT_DURATION / 1000 };
    }

    return {
      status: 'wrong',
      message: 'wrongPin',
      attemptsLeft
    };
  }

  // ── Check lockout status ──
  function isLockedOut() {
    if (state.lockoutUntil > Date.now()) return true;
    state.lockoutUntil = 0;
    return false;
  }

  // ── Generate and "send" OTP ──
  function generateOTP() {
    state.currentOTP = CryptoEngine.generateOTP(6);
    state.otpExpiry = Date.now() + OTP_VALIDITY;
    return state.currentOTP;
  }

  // ── Verify OTP ──
  function verifyOTP(enteredOTP) {
    if (Date.now() > state.otpExpiry) {
      return { status: 'expired', message: 'otpExpired' };
    }

    if (enteredOTP === state.currentOTP) {
      state.isAuthenticated = true;
      state.sessionStart = Date.now();
      state.lastActivity = Date.now();
      startActivityMonitor();
      return { status: 'success' };
    }

    return { status: 'wrong', message: 'Wrong OTP. Try again.' };
  }

  // ── Get OTP time remaining ──
  function getOTPTimeRemaining() {
    const remaining = Math.max(0, state.otpExpiry - Date.now());
    return Math.ceil(remaining / 1000);
  }

  // ── Is OTP expired ──
  function isOTPExpired() {
    return Date.now() > state.otpExpiry;
  }

  // ── Session management ──
  function startActivityMonitor() {
    stopActivityMonitor();
    activityTimer = setInterval(() => {
      if (Date.now() - state.lastActivity > SESSION_TIMEOUT) {
        logout();
        window.dispatchEvent(new CustomEvent('sessionExpired'));
      }
    }, 10000);
  }

  function stopActivityMonitor() {
    if (activityTimer) {
      clearInterval(activityTimer);
      activityTimer = null;
    }
  }

  function recordActivity() {
    state.lastActivity = Date.now();
  }

  function isAuthenticated() {
    return state.isAuthenticated;
  }

  // ── Logout ──
  function logout() {
    state.isAuthenticated = false;
    state.sessionStart = 0;
    state.lastActivity = 0;
    state.currentOTP = null;
    stopActivityMonitor();
  }

  // ── Reset PIN setup state ──
  function resetPinSetup() {
    state.pinSetupStep = 'create';
    state.tempPin = '';
  }

  // ── Get state info ──
  function getAttemptInfo() {
    return {
      failedAttempts: state.failedAttempts,
      attemptsLeft: MAX_ATTEMPTS - state.failedAttempts,
      isLocked: isLockedOut(),
      lockoutRemaining: isLockedOut() ? Math.ceil((state.lockoutUntil - Date.now()) / 1000) : 0
    };
  }

  function getPinSetupStep() {
    return state.pinSetupStep;
  }

  return {
    hasPinSet,
    setupPin,
    verifyPin,
    generateOTP,
    verifyOTP,
    getOTPTimeRemaining,
    isOTPExpired,
    isAuthenticated,
    recordActivity,
    logout,
    resetPinSetup,
    getAttemptInfo,
    getPinSetupStep
  };
})();

window.Auth = Auth;
