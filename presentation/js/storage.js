/* ============================================
   KavachPay Storage Module
   IndexedDB wrapper + offline queue
   ============================================ */

const Storage = (() => {
  const DB_NAME = 'kavachpay_db';
  const DB_VERSION = 1;
  let db = null;

  // ── Initialize Database ──
  function init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);

      request.onupgradeneeded = (event) => {
        const database = event.target.result;

        // User profile store
        if (!database.objectStoreNames.contains('users')) {
          database.createObjectStore('users', { keyPath: 'id' });
        }

        // Transactions store
        if (!database.objectStoreNames.contains('transactions')) {
          const txStore = database.createObjectStore('transactions', { keyPath: 'id' });
          txStore.createIndex('timestamp', 'timestamp', { unique: false });
          txStore.createIndex('status', 'status', { unique: false });
        }

        // Behavioral profile store
        if (!database.objectStoreNames.contains('profiles')) {
          database.createObjectStore('profiles', { keyPath: 'userId' });
        }

        // Offline queue store
        if (!database.objectStoreNames.contains('offlineQueue')) {
          database.createObjectStore('offlineQueue', { keyPath: 'id', autoIncrement: true });
        }

        // Alerts store
        if (!database.objectStoreNames.contains('alerts')) {
          const alertStore = database.createObjectStore('alerts', { keyPath: 'id' });
          alertStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        db = event.target.result;
        resolve(db);
      };
    });
  }

  // ── Generic CRUD Operations ──
  function save(storeName, data) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.put(data);
      request.onsuccess = () => resolve(data);
      request.onerror = () => reject(request.error);
    });
  }

  function get(storeName, key) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function getAll(storeName) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function remove(storeName, key) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.delete(key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  function clearStore(storeName) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.clear();
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  function count(storeName) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.count();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // ── User Operations ──
  async function saveUser(user) {
    return save('users', user);
  }

  async function getUser(id = 'default') {
    return get('users', id);
  }

  // ── Transaction Operations ──
  async function saveTransaction(transaction) {
    return save('transactions', transaction);
  }

  async function getTransaction(id) {
    return get('transactions', id);
  }

  async function getAllTransactions() {
    const txs = await getAll('transactions');
    return txs.sort((a, b) => b.timestamp - a.timestamp);
  }

  async function getTransactionsByStatus(status) {
    const txs = await getAllTransactions();
    return txs.filter(tx => tx.status === status);
  }

  async function getRecentTransactions(limit = 5) {
    const txs = await getAllTransactions();
    return txs.slice(0, limit);
  }

  // ── Behavioral Profile ──
  async function saveProfile(profile) {
    return save('profiles', profile);
  }

  async function getProfile(userId = 'default') {
    return get('profiles', userId);
  }

  // ── Offline Queue ──
  async function addToQueue(item) {
    return save('offlineQueue', { ...item, queuedAt: Date.now() });
  }

  async function getQueue() {
    return getAll('offlineQueue');
  }

  async function clearQueue() {
    return clearStore('offlineQueue');
  }

  // ── Alerts ──
  async function saveAlert(alert) {
    return save('alerts', alert);
  }

  async function getAllAlerts() {
    const alerts = await getAll('alerts');
    return alerts.sort((a, b) => b.timestamp - a.timestamp);
  }

  async function getRecentAlerts(limit = 5) {
    const alerts = await getAllAlerts();
    return alerts.slice(0, limit);
  }

  // ── Stats ──
  async function getStats() {
    const txs = await getAllTransactions();
    const safe = txs.filter(tx => tx.riskLevel === 'safe').length;
    const flagged = txs.filter(tx => tx.riskLevel === 'warning').length;
    const blocked = txs.filter(tx => tx.riskLevel === 'danger' || tx.status === 'blocked').length;
    const total = txs.length;
    const alerts = await getAllAlerts();

    return { total, safe, flagged, blocked, alertCount: alerts.length };
  }

  // ── Reset All Data ──
  async function resetAll() {
    await clearStore('users');
    await clearStore('transactions');
    await clearStore('profiles');
    await clearStore('offlineQueue');
    await clearStore('alerts');
    localStorage.clear();
  }

  return {
    init,
    saveUser, getUser,
    saveTransaction, getTransaction, getAllTransactions,
    getTransactionsByStatus, getRecentTransactions,
    saveProfile, getProfile,
    addToQueue, getQueue, clearQueue,
    saveAlert, getAllAlerts, getRecentAlerts,
    getStats,
    resetAll,
    count
  };
})();

window.Storage = Storage;
