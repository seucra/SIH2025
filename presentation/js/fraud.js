/* ============================================
   KavachPay Fraud Detection Engine
   Rule-based + Statistical anomaly detection
   ============================================ */

const FraudEngine = (() => {

  // ── Default Behavioral Profile ──
  function getDefaultProfile() {
    return {
      userId: 'default',
      avgAmount: 2000,
      maxAmount: 10000,
      stdDevAmount: 1500,
      totalTransactions: 0,
      dailyTransactions: 0,
      dailyTotal: 0,
      lastTransactionTime: 0,
      recentTransactionTimes: [],
      knownRecipients: [],
      typicalHours: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
      dailyLimit: 50000,
      lastResetDate: new Date().toDateString()
    };
  }

  // ── Risk Rules ──
  const rules = {
    // Rule 1: Unusual amount (> 3σ above average)
    unusualAmount: (amount, profile) => {
      const threshold = profile.avgAmount + (3 * profile.stdDevAmount);
      if (amount > threshold && profile.totalTransactions > 3) {
        const severity = Math.min(((amount - threshold) / threshold) * 40, 40);
        return {
          triggered: true,
          score: Math.round(15 + severity),
          label: 'unusualAmount',
          detail: `₹${amount} is significantly above your average of ₹${Math.round(profile.avgAmount)}`
        };
      }
      return { triggered: false, score: 0 };
    },

    // Rule 2: Rapid transactions (>3 in 5 minutes)
    rapidTransactions: (timestamp, profile) => {
      const fiveMinAgo = timestamp - (5 * 60 * 1000);
      const recentCount = profile.recentTransactionTimes
        .filter(t => t > fiveMinAgo).length;

      if (recentCount >= 3) {
        return {
          triggered: true,
          score: 25 + (recentCount - 3) * 5,
          label: 'rapidTransactions',
          detail: `${recentCount + 1} transactions in the last 5 minutes`
        };
      }
      return { triggered: false, score: 0 };
    },

    // Rule 3: Odd hours (12AM - 5AM)
    oddHours: (timestamp) => {
      const hour = new Date(timestamp).getHours();
      if (hour >= 0 && hour < 5) {
        return {
          triggered: true,
          score: 12,
          label: 'oddHours',
          detail: `Transaction at ${hour}:${String(new Date(timestamp).getMinutes()).padStart(2, '0')} — unusual banking hours`
        };
      }
      return { triggered: false, score: 0 };
    },

    // Rule 4: Suspiciously round amounts
    roundAmount: (amount) => {
      if (amount >= 5000 && amount % 1000 === 0 && amount >= 10000) {
        return {
          triggered: true,
          score: 8,
          label: 'roundAmount',
          detail: `₹${amount.toLocaleString()} is a suspiciously round amount`
        };
      }
      return { triggered: false, score: 0 };
    },

    // Rule 5: Daily velocity check
    velocityExceeded: (amount, profile) => {
      const currentDate = new Date().toDateString();
      let dailyTotal = profile.dailyTotal;

      // Reset daily counter if new day
      if (profile.lastResetDate !== currentDate) {
        dailyTotal = 0;
      }

      if ((dailyTotal + amount) > profile.dailyLimit) {
        return {
          triggered: true,
          score: 30,
          label: 'velocityExceeded',
          detail: `Daily limit of ₹${profile.dailyLimit.toLocaleString()} would be exceeded`
        };
      }
      return { triggered: false, score: 0 };
    },

    // Rule 6: New recipient
    newRecipient: (recipient, profile) => {
      if (!profile.knownRecipients.includes(recipient) && profile.totalTransactions > 2) {
        return {
          triggered: true,
          score: 8,
          label: 'newRecipient',
          detail: `First transaction to "${recipient}"`
        };
      }
      return { triggered: false, score: 0 };
    }
  };

  // ── Analyze Transaction ──
  function analyzeTransaction(transaction, profile) {
    profile = profile || getDefaultProfile();
    const timestamp = transaction.timestamp || Date.now();
    const flags = [];
    let totalScore = 0;

    // Run all rules
    const r1 = rules.unusualAmount(transaction.amount, profile);
    if (r1.triggered) { flags.push(r1); totalScore += r1.score; }

    const r2 = rules.rapidTransactions(timestamp, profile);
    if (r2.triggered) { flags.push(r2); totalScore += r2.score; }

    const r3 = rules.oddHours(timestamp);
    if (r3.triggered) { flags.push(r3); totalScore += r3.score; }

    const r4 = rules.roundAmount(transaction.amount);
    if (r4.triggered) { flags.push(r4); totalScore += r4.score; }

    const r5 = rules.velocityExceeded(transaction.amount, profile);
    if (r5.triggered) { flags.push(r5); totalScore += r5.score; }

    const r6 = rules.newRecipient(transaction.recipient, profile);
    if (r6.triggered) { flags.push(r6); totalScore += r6.score; }

    // Cap score at 100
    totalScore = Math.min(totalScore, 100);

    // Determine risk level
    let riskLevel, recommendation;
    if (totalScore <= 30) {
      riskLevel = 'safe';
      recommendation = 'approve';
    } else if (totalScore <= 60) {
      riskLevel = 'warning';
      recommendation = 'review';
    } else {
      riskLevel = 'danger';
      recommendation = 'block';
    }

    return {
      score: totalScore,
      riskLevel,
      recommendation,
      flags: flags.sort((a, b) => b.score - a.score),
      analyzedAt: Date.now()
    };
  }

  // ── Update Behavioral Profile After Transaction ──
  function updateProfile(transaction, profile) {
    profile = profile || getDefaultProfile();
    const currentDate = new Date().toDateString();

    // Reset daily counters if new day
    if (profile.lastResetDate !== currentDate) {
      profile.dailyTransactions = 0;
      profile.dailyTotal = 0;
      profile.lastResetDate = currentDate;
    }

    // Update running average and std deviation
    const n = profile.totalTransactions + 1;
    const oldAvg = profile.avgAmount;
    const newAvg = oldAvg + (transaction.amount - oldAvg) / n;

    // Welford's online algorithm for standard deviation
    const oldStdDev = profile.stdDevAmount;
    const newStdDev = n < 3 ? oldStdDev :
      Math.sqrt(
        ((n - 2) * oldStdDev * oldStdDev + (transaction.amount - oldAvg) * (transaction.amount - newAvg)) / (n - 1)
      );

    profile.avgAmount = newAvg;
    profile.stdDevAmount = Math.max(newStdDev, 500); // Floor std dev
    profile.maxAmount = Math.max(profile.maxAmount, transaction.amount);
    profile.totalTransactions = n;
    profile.dailyTransactions++;
    profile.dailyTotal += transaction.amount;
    profile.lastTransactionTime = Date.now();

    // Keep last 20 transaction times for velocity check
    profile.recentTransactionTimes.push(Date.now());
    if (profile.recentTransactionTimes.length > 20) {
      profile.recentTransactionTimes = profile.recentTransactionTimes.slice(-20);
    }

    // Add to known recipients
    if (transaction.recipient && !profile.knownRecipients.includes(transaction.recipient)) {
      profile.knownRecipients.push(transaction.recipient);
    }

    return profile;
  }

  // ── Get risk color ──
  function getRiskColor(score) {
    if (score <= 30) return 'var(--risk-safe)';
    if (score <= 60) return 'var(--risk-warning)';
    return 'var(--risk-danger)';
  }

  function getRiskBg(score) {
    if (score <= 30) return 'var(--risk-safe-bg)';
    if (score <= 60) return 'var(--risk-warning-bg)';
    return 'var(--risk-danger-bg)';
  }

  function getRiskLabel(score) {
    const { t } = window.I18n;
    if (score <= 30) return t('riskSafe');
    if (score <= 60) return t('riskReview');
    return t('riskBlocked');
  }

  function getRiskEmoji(score) {
    if (score <= 30) return '✅';
    if (score <= 60) return '⚠️';
    return '🚨';
  }

  // ── Simulate different fraud scenarios ──
  function getSimulatedTransaction(type) {
    const now = Date.now();
    switch (type) {
      case 'safe':
        return {
          id: 'sim_' + now,
          amount: 500 + Math.floor(Math.random() * 1500),
          recipient: 'Priya Sharma',
          note: 'Groceries',
          timestamp: now,
          type: 'debit'
        };

      case 'suspicious':
        return {
          id: 'sim_' + now,
          amount: 15000 + Math.floor(Math.random() * 10000),
          recipient: 'Unknown Merchant',
          note: 'Online Purchase',
          timestamp: now,
          type: 'debit'
        };

      case 'fraud':
        // Set time to 2 AM for odd hours trigger
        const fraudDate = new Date();
        fraudDate.setHours(2, 30, 0);
        return {
          id: 'sim_' + now,
          amount: 45000,
          recipient: 'Suspicious Account XZ',
          note: '',
          timestamp: fraudDate.getTime(),
          type: 'debit'
        };

      default:
        return null;
    }
  }

  return {
    analyzeTransaction,
    updateProfile,
    getDefaultProfile,
    getRiskColor,
    getRiskBg,
    getRiskLabel,
    getRiskEmoji,
    getSimulatedTransaction
  };
})();

window.FraudEngine = FraudEngine;
