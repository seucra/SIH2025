/* ============================================
   KavachPay Internationalization
   English + Hindi translations
   ============================================ */

const translations = {
  en: {
    // App
    appName: 'KavachPay',
    tagline: 'Securing Your Transactions',
    loading: 'Loading...',

    // Auth
    createPin: 'Create Your PIN',
    confirmPin: 'Confirm Your PIN',
    enterPin: 'Enter Your PIN',
    pinMismatch: 'PINs do not match. Try again.',
    wrongPin: 'Wrong PIN. Try again.',
    attemptsLeft: 'attempts left',
    accountLocked: 'Account locked. Try after 30 seconds.',
    forgotPin: 'Forgot PIN?',
    welcomeBack: 'Welcome Back',

    // OTP
    otpTitle: 'Verify OTP',
    otpSent: 'We sent a code to your phone',
    otpPhone: '📱 +91 ••••••',
    resendOtp: 'Resend OTP',
    resendIn: 'Resend in',
    otpExpired: 'OTP expired. Request a new one.',
    verifyBtn: 'Verify',
    otpNotification: 'Your OTP is:',

    // Dashboard
    greeting: 'Namaste',
    totalBalance: 'Total Balance',
    hideBalance: 'Hide',
    showBalance: 'Show',
    quickActions: 'Quick Actions',
    sendMoney: 'Send',
    receiveMoney: 'Receive',
    history: 'History',
    scanQr: 'Scan QR',
    securityStatus: 'Security Status',
    protected: 'Protected',
    recentTransactions: 'Recent Transactions',
    viewAll: 'View All',
    noTransactions: 'No transactions yet',
    fraudsBlocked: 'Frauds Blocked',
    riskScore: 'Risk Score',
    todayLabel: 'Today',
    yesterdayLabel: 'Yesterday',

    // Send Money
    sendMoneyTitle: 'Send Money',
    recipient: 'Recipient',
    recipientPlaceholder: 'Name or Phone Number',
    amount: 'Amount',
    amountPlaceholder: 'Enter amount',
    note: 'Note (Optional)',
    notePlaceholder: 'What\'s this for?',
    liveRiskAssessment: 'Live Risk Assessment',
    riskFactors: 'Risk Factors',
    sendNow: 'Send Now',
    processing: 'Processing...',
    confirmTransaction: 'Confirm Transaction',

    // Risk
    riskSafe: 'Safe',
    riskReview: 'Review Required',
    riskBlocked: 'Blocked',
    unusualAmount: 'Unusual amount',
    rapidTransactions: 'Rapid transactions',
    oddHours: 'Odd hour transaction',
    roundAmount: 'Suspiciously round amount',
    velocityExceeded: 'Daily limit exceeded',
    newRecipient: 'New recipient',
    lowRiskDesc: 'Transaction appears normal',
    mediumRiskDesc: 'Some anomalies detected',
    highRiskDesc: 'High fraud probability',

    // Fraud Alert
    fraudAlertTitle: '⚠️ Fraud Alert',
    transactionBlocked: 'Transaction Blocked',
    suspiciousActivity: 'Suspicious activity detected',
    blockTransaction: 'Block Transaction',
    verifyAndProceed: 'Verify & Proceed',
    autoBlockIn: 'Auto-blocking in',

    // Transaction Detail
    transactionDetail: 'Transaction Details',
    status: 'Status',
    successful: 'Successful',
    blocked: 'Blocked',
    pending: 'Pending',
    from: 'From',
    to: 'To',
    dateTime: 'Date & Time',
    riskAnalysis: 'Risk Analysis',
    encryptedHash: 'Encrypted Hash',
    verificationCode: 'Verification Code',

    // Security Center
    securityCenter: 'Security Center',
    overallSecurity: 'Overall Security Score',
    blockedAttempts: 'Blocked Attempts',
    totalTransactions: 'Total Transactions',
    safeTransactions: 'Safe',
    flaggedTransactions: 'Flagged',
    blockedTransactions: 'Blocked',
    encryptionDemo: 'Encryption Demo',
    enterText: 'Enter text to encrypt',
    encrypt: 'Encrypt',
    decrypt: 'Decrypt',
    plaintext: 'Plaintext',
    encrypted: 'Encrypted',
    decrypted: 'Decrypted',
    deviceTrust: 'Device Trust',
    trustedDevice: 'Trusted Device',
    lastVerified: 'Last verified',
    recentAlerts: 'Recent Alerts',

    // Settings
    settings: 'Settings',
    language: 'Language',
    english: 'English',
    hindi: 'हिंदी',
    changePin: 'Change PIN',
    transactionLimit: 'Daily Transaction Limit',
    biometric: 'Biometric Auth',
    notifications: 'Notifications',
    darkMode: 'Dark Mode',
    about: 'About KavachPay',
    version: 'Version 1.0.0',
    comingSoon: 'Coming Soon',
    logout: 'Logout',

    // Demo
    demoControls: 'Demo Controls',
    simulateSafe: 'Safe Transaction',
    simulateSuspicious: 'Suspicious Transaction',
    simulateFraud: 'Fraud Attack',
    toggleOffline: 'Toggle Offline',
    showEncryption: 'Encryption Demo',
    resetDemo: 'Reset Demo',

    // General
    ok: 'OK',
    cancel: 'Cancel',
    close: 'Close',
    back: 'Back',
    next: 'Next',
    done: 'Done',
    save: 'Save',
    rupeeSymbol: '₹',
    offline: 'Offline',
    online: 'Online',
    transactionSuccess: 'Transaction Successful!',
  },

  hi: {
    // App
    appName: 'कवचPay',
    tagline: 'आपके लेन-देन को सुरक्षित करना',
    loading: 'लोड हो रहा है...',

    // Auth
    createPin: 'अपना PIN बनाएं',
    confirmPin: 'PIN की पुष्टि करें',
    enterPin: 'अपना PIN दर्ज करें',
    pinMismatch: 'PIN मेल नहीं खाता। पुनः प्रयास करें।',
    wrongPin: 'गलत PIN। पुनः प्रयास करें।',
    attemptsLeft: 'प्रयास शेष',
    accountLocked: 'खाता लॉक। 30 सेकंड बाद प्रयास करें।',
    forgotPin: 'PIN भूल गए?',
    welcomeBack: 'वापसी पर स्वागत',

    // OTP
    otpTitle: 'OTP सत्यापित करें',
    otpSent: 'हमने आपके फोन पर कोड भेजा',
    otpPhone: '📱 +91 ••••••',
    resendOtp: 'OTP पुनः भेजें',
    resendIn: 'पुनः भेजें',
    otpExpired: 'OTP समाप्त। नया अनुरोध करें।',
    verifyBtn: 'सत्यापित करें',
    otpNotification: 'आपका OTP है:',

    // Dashboard
    greeting: 'नमस्ते',
    totalBalance: 'कुल शेष',
    hideBalance: 'छुपाएं',
    showBalance: 'दिखाएं',
    quickActions: 'त्वरित कार्य',
    sendMoney: 'भेजें',
    receiveMoney: 'प्राप्त करें',
    history: 'इतिहास',
    scanQr: 'QR स्कैन',
    securityStatus: 'सुरक्षा स्थिति',
    protected: 'सुरक्षित',
    recentTransactions: 'हाल के लेन-देन',
    viewAll: 'सभी देखें',
    noTransactions: 'कोई लेन-देन नहीं',
    fraudsBlocked: 'धोखाधड़ी रोकी',
    riskScore: 'जोखिम स्कोर',
    todayLabel: 'आज',
    yesterdayLabel: 'कल',

    // Send Money
    sendMoneyTitle: 'पैसे भेजें',
    recipient: 'प्राप्तकर्ता',
    recipientPlaceholder: 'नाम या फोन नंबर',
    amount: 'राशि',
    amountPlaceholder: 'राशि दर्ज करें',
    note: 'नोट (वैकल्पिक)',
    notePlaceholder: 'यह किसलिए है?',
    liveRiskAssessment: 'लाइव जोखिम मूल्यांकन',
    riskFactors: 'जोखिम कारक',
    sendNow: 'अभी भेजें',
    processing: 'प्रसंस्करण...',
    confirmTransaction: 'लेन-देन की पुष्टि करें',

    // Risk
    riskSafe: 'सुरक्षित',
    riskReview: 'समीक्षा आवश्यक',
    riskBlocked: 'अवरुद्ध',
    unusualAmount: 'असामान्य राशि',
    rapidTransactions: 'तेज लेन-देन',
    oddHours: 'असामान्य समय',
    roundAmount: 'संदिग्ध गोल राशि',
    velocityExceeded: 'दैनिक सीमा पार',
    newRecipient: 'नया प्राप्तकर्ता',
    lowRiskDesc: 'लेन-देन सामान्य है',
    mediumRiskDesc: 'कुछ विसंगतियां पाई गईं',
    highRiskDesc: 'उच्च धोखाधड़ी संभावना',

    // Fraud Alert
    fraudAlertTitle: '⚠️ धोखाधड़ी चेतावनी',
    transactionBlocked: 'लेन-देन अवरुद्ध',
    suspiciousActivity: 'संदिग्ध गतिविधि का पता',
    blockTransaction: 'लेन-देन रोकें',
    verifyAndProceed: 'सत्यापित करें और आगे बढ़ें',
    autoBlockIn: 'स्वतः अवरुद्ध होगा',

    // Transaction Detail
    transactionDetail: 'लेन-देन विवरण',
    status: 'स्थिति',
    successful: 'सफल',
    blocked: 'अवरुद्ध',
    pending: 'लंबित',
    from: 'से',
    to: 'को',
    dateTime: 'दिनांक और समय',
    riskAnalysis: 'जोखिम विश्लेषण',
    encryptedHash: 'एन्क्रिप्टेड हैश',
    verificationCode: 'सत्यापन कोड',

    // Security Center
    securityCenter: 'सुरक्षा केंद्र',
    overallSecurity: 'समग्र सुरक्षा स्कोर',
    blockedAttempts: 'अवरुद्ध प्रयास',
    totalTransactions: 'कुल लेन-देन',
    safeTransactions: 'सुरक्षित',
    flaggedTransactions: 'चिन्हित',
    blockedTransactions: 'अवरुद्ध',
    encryptionDemo: 'एन्क्रिप्शन डेमो',
    enterText: 'एन्क्रिप्ट करने हेतु टेक्स्ट दर्ज करें',
    encrypt: 'एन्क्रिप्ट',
    decrypt: 'डिक्रिप्ट',
    plaintext: 'सादा टेक्स्ट',
    encrypted: 'एन्क्रिप्टेड',
    decrypted: 'डिक्रिप्टेड',
    deviceTrust: 'डिवाइस विश्वास',
    trustedDevice: 'विश्वसनीय डिवाइस',
    lastVerified: 'अंतिम सत्यापन',
    recentAlerts: 'हाल की चेतावनियां',

    // Settings
    settings: 'सेटिंग्स',
    language: 'भाषा',
    english: 'English',
    hindi: 'हिंदी',
    changePin: 'PIN बदलें',
    transactionLimit: 'दैनिक लेन-देन सीमा',
    biometric: 'बायोमेट्रिक प्रमाणीकरण',
    notifications: 'सूचनाएं',
    darkMode: 'डार्क मोड',
    about: 'KavachPay के बारे में',
    version: 'संस्करण 1.0.0',
    comingSoon: 'जल्द आ रहा है',
    logout: 'लॉगआउट',

    // Demo
    demoControls: 'डेमो नियंत्रण',
    simulateSafe: 'सुरक्षित लेन-देन',
    simulateSuspicious: 'संदिग्ध लेन-देन',
    simulateFraud: 'धोखाधड़ी हमला',
    toggleOffline: 'ऑफलाइन टॉगल',
    showEncryption: 'एन्क्रिप्शन डेमो',
    resetDemo: 'डेमो रीसेट',

    // General
    ok: 'ठीक है',
    cancel: 'रद्द करें',
    close: 'बंद करें',
    back: 'वापस',
    next: 'आगे',
    done: 'हो गया',
    save: 'सहेजें',
    rupeeSymbol: '₹',
    offline: 'ऑफलाइन',
    online: 'ऑनलाइन',
    transactionSuccess: 'लेन-देन सफल!',
  }
};

let currentLanguage = 'en';

function t(key) {
  return translations[currentLanguage]?.[key] || translations['en']?.[key] || key;
}

function setLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem('kavachpay_lang', lang);
  document.documentElement.setAttribute('lang', lang);
  // Dispatch event for UI update
  window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang } }));
}

function getCurrentLanguage() {
  return currentLanguage;
}

function initLanguage() {
  const saved = localStorage.getItem('kavachpay_lang');
  if (saved && translations[saved]) {
    currentLanguage = saved;
  }
  document.documentElement.setAttribute('lang', currentLanguage);
}

// Export for module usage
window.I18n = { t, setLanguage, getCurrentLanguage, initLanguage };
