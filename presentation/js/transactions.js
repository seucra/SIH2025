/* ============================================
   KavachPay Transaction Engine
   Transaction management + demo data
   ============================================ */

const TransactionEngine = (() => {

  // ── Create a new transaction ──
  async function createTransaction(data) {
    const tx = {
      id: 'tx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      amount: data.amount,
      recipient: data.recipient,
      sender: data.sender || 'Rajesh Kumar',
      note: data.note || '',
      type: data.type || 'debit',
      timestamp: data.timestamp || Date.now(),
      status: 'pending',
      riskScore: 0,
      riskLevel: 'safe',
      riskFlags: [],
      hash: '',
      verificationCode: ''
    };

    // Generate transaction hash
    tx.hash = await CryptoEngine.generateTransactionHash(tx);
    tx.verificationCode = CryptoEngine.generateVerificationCode();

    // Run fraud analysis
    let profile = await Storage.getProfile('default');
    if (!profile) {
      profile = FraudEngine.getDefaultProfile();
    }

    const analysis = FraudEngine.analyzeTransaction(tx, profile);
    tx.riskScore = analysis.score;
    tx.riskLevel = analysis.riskLevel;
    tx.riskFlags = analysis.flags;

    return { transaction: tx, analysis, profile };
  }

  // ── Process transaction (approve/block) ──
  async function processTransaction(tx, action) {
    if (action === 'approve') {
      tx.status = 'successful';
    } else if (action === 'block') {
      tx.status = 'blocked';
    }

    // Save transaction
    await Storage.saveTransaction(tx);

    // Update behavioral profile if approved
    if (tx.status === 'successful') {
      let profile = await Storage.getProfile('default');
      if (!profile) profile = FraudEngine.getDefaultProfile();
      profile = FraudEngine.updateProfile(tx, profile);
      await Storage.saveProfile(profile);

      // Update user balance
      const user = await Storage.getUser('default');
      if (user) {
        if (tx.type === 'debit') {
          user.balance -= tx.amount;
        } else {
          user.balance += tx.amount;
        }
        await Storage.saveUser(user);
      }
    }

    // Create alert for blocked/flagged transactions
    if (tx.status === 'blocked' || tx.riskLevel !== 'safe') {
      await Storage.saveAlert({
        id: 'alert_' + Date.now(),
        transactionId: tx.id,
        type: tx.status === 'blocked' ? 'blocked' : 'flagged',
        riskScore: tx.riskScore,
        riskLevel: tx.riskLevel,
        amount: tx.amount,
        recipient: tx.recipient,
        flags: tx.riskFlags,
        timestamp: Date.now()
      });
    }

    return tx;
  }

  // ── Generate demo transaction history ──
  function generateDemoData() {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const hour = 60 * 60 * 1000;

    const recipients = [
      'Priya Sharma', 'Amit Patel', 'Suresh Verma',
      'Meera Devi', 'Kisan Seva Store', 'SBI Insurance',
      'Electricity Board', 'Ram Medical'
    ];

    const notes = [
      'Groceries', 'Medicine', 'School fees', 'Electricity bill',
      'Insurance premium', 'Farm supplies', 'Mobile recharge',
      'Monthly savings', 'Fertilizer', 'Seeds purchase'
    ];

    const transactions = [
      // Today
      {
        id: 'tx_demo_001',
        amount: 450,
        recipient: 'Kisan Seva Store',
        sender: 'Rajesh Kumar',
        note: 'Farm supplies',
        type: 'debit',
        timestamp: now - 2 * hour,
        status: 'successful',
        riskScore: 5,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'a3f2b1c4d5e6f7890abcdef1234567890abcdef12345678',
        verificationCode: 'KP8X2M4N'
      },
      {
        id: 'tx_demo_002',
        amount: 1200,
        recipient: 'Electricity Board',
        sender: 'Rajesh Kumar',
        note: 'Electricity bill',
        type: 'debit',
        timestamp: now - 5 * hour,
        status: 'successful',
        riskScore: 3,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'b4g3c2d5e6f7890abcdef1234567890abcdef12345679',
        verificationCode: 'KP9Y3N5O'
      },
      // Yesterday
      {
        id: 'tx_demo_003',
        amount: 250,
        recipient: 'Ram Medical',
        sender: 'Rajesh Kumar',
        note: 'Medicine',
        type: 'debit',
        timestamp: now - 1 * day - 3 * hour,
        status: 'successful',
        riskScore: 2,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'c5h4d3e6f7890abcdef1234567890abcdef12345680',
        verificationCode: 'KPA4O6P'
      },
      {
        id: 'tx_demo_004',
        amount: 5000,
        recipient: 'SBI Insurance',
        sender: 'Rajesh Kumar',
        note: 'Insurance premium',
        type: 'debit',
        timestamp: now - 1 * day - 6 * hour,
        status: 'successful',
        riskScore: 12,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'd6i5e4f7890abcdef1234567890abcdef12345681',
        verificationCode: 'KPB5P7Q'
      },
      {
        id: 'tx_demo_005',
        amount: 3000,
        recipient: 'Rajesh Kumar',
        sender: 'Amit Patel',
        note: 'Payment received',
        type: 'credit',
        timestamp: now - 1 * day - 8 * hour,
        status: 'successful',
        riskScore: 0,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'e7j6f5g890abcdef1234567890abcdef12345682',
        verificationCode: 'KPC6Q8R'
      },
      // 2 days ago
      {
        id: 'tx_demo_006',
        amount: 800,
        recipient: 'Meera Devi',
        sender: 'Rajesh Kumar',
        note: 'School fees',
        type: 'debit',
        timestamp: now - 2 * day - 4 * hour,
        status: 'successful',
        riskScore: 5,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'f8k7g6h90abcdef1234567890abcdef12345683',
        verificationCode: 'KPD7R9S'
      },
      {
        id: 'tx_demo_007',
        amount: 15000,
        recipient: 'Unknown Dealer',
        sender: 'Rajesh Kumar',
        note: '',
        type: 'debit',
        timestamp: now - 2 * day - 1 * hour,
        status: 'blocked',
        riskScore: 72,
        riskLevel: 'danger',
        riskFlags: [
          { label: 'unusualAmount', score: 35, detail: '₹15,000 is significantly above average' },
          { label: 'newRecipient', score: 8, detail: 'First transaction to "Unknown Dealer"' },
          { label: 'roundAmount', score: 8, detail: '₹15,000 is a suspiciously round amount' },
          { label: 'rapidTransactions', score: 25, detail: '4 transactions in the last 5 minutes' }
        ],
        hash: 'g9l8h7i0abcdef1234567890abcdef12345684',
        verificationCode: 'KPE8S0T'
      },
      // 3 days ago
      {
        id: 'tx_demo_008',
        amount: 350,
        recipient: 'Priya Sharma',
        sender: 'Rajesh Kumar',
        note: 'Groceries',
        type: 'debit',
        timestamp: now - 3 * day - 5 * hour,
        status: 'successful',
        riskScore: 0,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'h0m9i8j1bcdef1234567890abcdef12345685',
        verificationCode: 'KPF9T1U'
      },
      {
        id: 'tx_demo_009',
        amount: 2000,
        recipient: 'Rajesh Kumar',
        sender: 'Suresh Verma',
        note: 'Loan repayment',
        type: 'credit',
        timestamp: now - 3 * day - 7 * hour,
        status: 'successful',
        riskScore: 0,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'i1n0j9k2cdef1234567890abcdef12345686',
        verificationCode: 'KPG0U2V'
      },
      {
        id: 'tx_demo_010',
        amount: 600,
        recipient: 'Kisan Seva Store',
        sender: 'Rajesh Kumar',
        note: 'Seeds purchase',
        type: 'debit',
        timestamp: now - 4 * day - 2 * hour,
        status: 'successful',
        riskScore: 4,
        riskLevel: 'safe',
        riskFlags: [],
        hash: 'j2o1k0l3def1234567890abcdef12345687',
        verificationCode: 'KPH1V3W'
      }
    ];

    const user = {
      id: 'default',
      name: 'Rajesh Kumar',
      phone: '+91 98765 43210',
      balance: 45750,
      accountNumber: '••••4521',
      bank: 'State Bank of India',
      createdAt: now - 30 * day
    };

    const profile = {
      userId: 'default',
      avgAmount: 1850,
      maxAmount: 5000,
      stdDevAmount: 1500,
      totalTransactions: 28,
      dailyTransactions: 2,
      dailyTotal: 1650,
      lastTransactionTime: now - 2 * hour,
      recentTransactionTimes: [now - 2 * hour, now - 5 * hour],
      knownRecipients: [
        'Priya Sharma', 'Amit Patel', 'Suresh Verma',
        'Meera Devi', 'Kisan Seva Store', 'SBI Insurance',
        'Electricity Board', 'Ram Medical'
      ],
      typicalHours: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
      dailyLimit: 50000,
      lastResetDate: new Date().toDateString()
    };

    const alerts = [
      {
        id: 'alert_demo_001',
        transactionId: 'tx_demo_007',
        type: 'blocked',
        riskScore: 72,
        riskLevel: 'danger',
        amount: 15000,
        recipient: 'Unknown Dealer',
        flags: transactions[6].riskFlags,
        timestamp: now - 2 * day - 1 * hour
      }
    ];

    return { user, transactions, profile, alerts };
  }

  // ── Format helpers ──
  function formatAmount(amount, type) {
    const prefix = type === 'credit' ? '+' : '-';
    return `${prefix} ₹${amount.toLocaleString('en-IN')}`;
  }

  function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const txDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (txDate.getTime() === today.getTime()) {
      return window.I18n.t('todayLabel') + ', ' + date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } else if (txDate.getTime() === yesterday.getTime()) {
      return window.I18n.t('yesterdayLabel') + ', ' + date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ', ' +
        date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    }
  }

  function getTransactionIcon(note) {
    const icons = {
      'Groceries': '🛒',
      'Medicine': '💊',
      'School fees': '📚',
      'Electricity bill': '⚡',
      'Insurance premium': '🛡️',
      'Farm supplies': '🌾',
      'Mobile recharge': '📱',
      'Monthly savings': '💰',
      'Fertilizer': '🧪',
      'Seeds purchase': '🌱',
      'Payment received': '💵',
      'Loan repayment': '🤝',
      'Online Purchase': '🛍️',
      'default': '💳'
    };
    return icons[note] || icons['default'];
  }

  return {
    createTransaction,
    processTransaction,
    generateDemoData,
    formatAmount,
    formatDate,
    getTransactionIcon
  };
})();

window.TransactionEngine = TransactionEngine;
