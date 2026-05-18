/* ============================================
   KavachPay Encryption Module
   AES-256-GCM via Web Crypto API
   ============================================ */

const CryptoEngine = (() => {
  const ALGO = 'AES-GCM';
  const KEY_LENGTH = 256;
  const IV_LENGTH = 12;
  const SALT_LENGTH = 16;
  const ITERATIONS = 100000;

  // ── Utility: ArrayBuffer ↔ Hex ──
  function bufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }

  function hexToBuffer(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes.buffer;
  }

  // ── Utility: String ↔ ArrayBuffer ──
  function stringToBuffer(str) {
    return new TextEncoder().encode(str);
  }

  function bufferToString(buffer) {
    return new TextDecoder().decode(buffer);
  }

  // ── Utility: ArrayBuffer → Base64 ──
  function bufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    bytes.forEach(b => binary += String.fromCharCode(b));
    return btoa(binary);
  }

  function base64ToBuffer(b64) {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  // ── Generate random bytes ──
  function getRandomBytes(length) {
    return crypto.getRandomValues(new Uint8Array(length));
  }

  // ── Derive key from PIN using PBKDF2 ──
  async function deriveKeyFromPin(pin, salt) {
    const pinBuffer = stringToBuffer(pin);

    // Import PIN as raw key material
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      pinBuffer,
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );

    // Derive AES key
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: ITERATIONS,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: ALGO, length: KEY_LENGTH },
      true,
      ['encrypt', 'decrypt']
    );

    return key;
  }

  // ── Encrypt data ──
  async function encrypt(plaintext, pin) {
    const salt = getRandomBytes(SALT_LENGTH);
    const iv = getRandomBytes(IV_LENGTH);
    const key = await deriveKeyFromPin(pin, salt);

    const encrypted = await crypto.subtle.encrypt(
      { name: ALGO, iv: iv },
      key,
      stringToBuffer(plaintext)
    );

    // Pack: salt + iv + ciphertext
    return {
      salt: bufferToBase64(salt),
      iv: bufferToBase64(iv),
      ciphertext: bufferToBase64(encrypted),
      combined: bufferToHex(salt) + ':' + bufferToHex(iv) + ':' + bufferToBase64(encrypted)
    };
  }

  // ── Decrypt data ──
  async function decrypt(encryptedData, pin) {
    const salt = new Uint8Array(base64ToBuffer(encryptedData.salt));
    const iv = new Uint8Array(base64ToBuffer(encryptedData.iv));
    const ciphertext = base64ToBuffer(encryptedData.ciphertext);

    const key = await deriveKeyFromPin(pin, salt);

    try {
      const decrypted = await crypto.subtle.decrypt(
        { name: ALGO, iv: iv },
        key,
        ciphertext
      );
      return bufferToString(decrypted);
    } catch (e) {
      throw new Error('Decryption failed — wrong PIN or corrupted data');
    }
  }

  // ── Hash PIN (for storage/verification) ──
  async function hashPin(pin) {
    const salt = getRandomBytes(SALT_LENGTH);
    const pinBuffer = stringToBuffer(pin);

    const keyMaterial = await crypto.subtle.importKey(
      'raw', pinBuffer, 'PBKDF2', false, ['deriveBits']
    );

    const hashBuffer = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
      keyMaterial,
      256
    );

    return {
      hash: bufferToHex(hashBuffer),
      salt: bufferToBase64(salt)
    };
  }

  // ── Verify PIN against stored hash ──
  async function verifyPin(pin, storedHash, storedSalt) {
    const salt = new Uint8Array(base64ToBuffer(storedSalt));
    const pinBuffer = stringToBuffer(pin);

    const keyMaterial = await crypto.subtle.importKey(
      'raw', pinBuffer, 'PBKDF2', false, ['deriveBits']
    );

    const hashBuffer = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
      keyMaterial,
      256
    );

    return bufferToHex(hashBuffer) === storedHash;
  }

  // ── Generate transaction hash ──
  async function generateTransactionHash(transactionData) {
    const data = JSON.stringify(transactionData);
    const buffer = stringToBuffer(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    return bufferToHex(hashBuffer);
  }

  // ── Generate OTP ──
  function generateOTP(length = 6) {
    const digits = getRandomBytes(length);
    return Array.from(digits).map(d => d % 10).join('');
  }

  // ── Generate verification code ──
  function generateVerificationCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const bytes = getRandomBytes(8);
    return Array.from(bytes).map(b => chars[b % chars.length]).join('');
  }

  // ── Demo: Show encryption process ──
  async function demoEncrypt(text) {
    const pin = '1234'; // Demo PIN
    const startTime = performance.now();
    const result = await encrypt(text, pin);
    const encryptTime = performance.now() - startTime;

    const decryptStart = performance.now();
    const decrypted = await decrypt(result, pin);
    const decryptTime = performance.now() - decryptStart;

    return {
      original: text,
      encrypted: result.combined.substring(0, 60) + '...',
      encryptedFull: result.combined,
      decrypted: decrypted,
      encryptTime: encryptTime.toFixed(2),
      decryptTime: decryptTime.toFixed(2),
      algorithm: 'AES-256-GCM',
      keyDerivation: 'PBKDF2 (100k iterations)',
      ivSize: '96-bit',
      saltSize: '128-bit'
    };
  }

  return {
    encrypt,
    decrypt,
    hashPin,
    verifyPin,
    generateTransactionHash,
    generateOTP,
    generateVerificationCode,
    demoEncrypt,
    bufferToHex,
    hexToBuffer
  };
})();

window.CryptoEngine = CryptoEngine;
