# 🛡️ KavachPay
### Cybersecurity Framework for Rural Digital Banking

> A lightweight, privacy-first mobile banking prototype with real-time fraud detection, AES-256-GCM encryption, and multi-factor authentication — built for low-end smartphones and limited connectivity.

---

## Live Site
> [Click Here](https://seucra.github.io/kat/)

---

## 📸 Preview

| PIN Authentication | Live Fraud Detection | Security Center |
|---|---|---|
| ATM-familiar 4-digit PIN + OTP | Risk score updates as you type | AES-256-GCM encryption demo |

---

## 🎯 Problem Statement

Rural banking users in India face two critical security gaps:
- **Fraud vulnerability** — unfamiliarity with digital scams, lack of real-time protection
- **Device constraints** — low-end Android phones, 2G/3G connectivity, shared devices

**KavachPay** solves this with a framework that is:
- ⚡ Lightweight — no framework, <500KB, no server required
- 🔐 Cryptographically secure — real AES-256-GCM via Web Crypto API
- 🌾 Rural-first UX — large touch targets, Hindi/English toggle, icon-driven navigation
- 📶 Offline-capable — Service Worker + IndexedDB queue

---

## ✨ Features

### 🔑 Multi-Factor Authentication
- **4-digit PIN** — hashed with PBKDF2 (100,000 iterations, SHA-256)
- **OTP verification** — 6-digit code with 60-second countdown timer
- **Brute-force protection** — account locks after 3 failed attempts (30s cooldown)
- **Session management** — auto-logout after 5 minutes of inactivity

### 🚨 Fraud Detection Engine
Real-time behavioral analysis on every transaction using 6 rules:

| Rule | Trigger | Risk Score |
|------|---------|-----------|
| Unusual Amount | > 3σ above user's average | +15–55 |
| Rapid Transactions | > 3 txns in 5 minutes | +25 |
| Odd Hours | Transaction between 12AM–5AM | +12 |
| Round Amount | Suspiciously large round number | +8 |
| Daily Velocity | Cumulative limit exceeded | +30 |
| New Recipient | First-time beneficiary | +8 |

**Risk Score → Action:**
- `0–30` ✅ Safe — auto-approved
- `31–60` ⚠️ Review — user confirmation required
- `61–100` 🚨 Blocked — OTP re-verification + auto-block in 15s

Fraud engine uses **Welford's online algorithm** for adaptive statistical profiling — it learns each user's normal transaction patterns over time.

### 🔐 Encryption
- **AES-256-GCM** for all transaction data at rest
- **PBKDF2** key derivation from user PIN (prevents rainbow table attacks)
- **Random 96-bit IV** per encryption operation
- **GCM authentication tag** for integrity verification
- All via the browser's native **Web Crypto API** — no external libraries

### 💾 Offline Support
- **Service Worker** caches all app assets for offline use
- **IndexedDB** stores encrypted transaction history locally
- **Offline queue** — transactions queued when disconnected, synced on reconnect
- Offline indicator badge in header

### 🌐 Accessibility & Localisation
- **Hindi + English** live toggle (100+ translated strings)
- **Large touch targets** (min 48px) for elderly/less-tech-savvy users
- **High-contrast** colour palette for outdoor readability
- **Icon-first** navigation — reduces literacy dependency

---

## 🗂️ Project Structure

```
kat/
├── index.html              # Single-page app — all screens
├── manifest.json           # PWA manifest (installable on phones)
├── sw.js                   # Service worker (offline caching)
├── css/
│   ├── variables.css       # Design tokens (colors, spacing, shadows)
│   ├── base.css            # Reset, typography, app shell
│   ├── animations.css      # Micro-animations & transitions
│   ├── components.css      # Splash, PIN, OTP screens
│   ├── components2.css     # Header, nav, dashboard
│   └── components3.css     # Send money, modals, settings, demo
└── js/
    ├── i18n.js             # Hindi/English translation system
    ├── crypto.js           # AES-256-GCM encryption module
    ├── storage.js          # IndexedDB wrapper
    ├── fraud.js            # Fraud detection engine
    ├── transactions.js     # Transaction management + demo data
    ├── auth.js             # PIN + OTP authentication
    ├── app.js              # Main controller (routing, auth screens)
    └── app2.js             # Dashboard, send, security, settings
```

---

## 🚀 Running the App

### Option 1 — No Install (Recommended)
```bash
# Run instantly with npx (no global install or sudo needed)
npx serve .
```

### Option 2 — Basic Python (Built-in)
```bash
# Run with Python's built-in server
python3 -m http.server 3000
```
Open → `http://localhost:3000`

### Option 2 — Direct file
```bash
# Just open in browser (some features limited without server)
firefox index.html
# or
google-chrome index.html
```

### First Login
1. Enter PIN `1234` on the keypad
2. Confirm PIN `1234`
3. Enter the OTP shown in the **green toast notification** at the top of the screen
4. You're in! 🎉

---

## 🧪 Demo Guide (Presentation)

Click the **purple 🧪 button** (bottom-right corner) to open Demo Controls:

| Demo Button | What It Shows |
|------------|--------------|
| ✅ Safe Transaction | Normal ₹500–2000 payment → approved instantly |
| ⚠️ Suspicious Transaction | High-value transfer → amber warning, user confirmation |
| 🚨 Fraud Attack | ₹45,000 to unknown at 2AM → **Risk Score 71/100**, auto-blocks |
| 📡 Toggle Offline | Simulates no connectivity — offline badge appears |
| 🔐 Encryption Demo | Live AES-256-GCM — shows plaintext → ciphertext → decrypted |
| 🔄 Reset Demo | Wipes all data for a fresh start |

### Recommended Demo Flow
```
1. Show Splash + PIN → "Classic ATM flow, familiar to rural users"
2. Dashboard → "SBI account, ₹45,750 balance, 1 fraud already blocked"
3. Send ₹500 to Priya Sharma → Risk 0, approved → "Safe transaction"
4. Demo → Fraud Attack → Risk 71/100 (red) → "₹45,000 to unknown at 2AM, blocked in 15s"
5. Security Center → Encrypt → "Real AES-256-GCM, same as HDFC/SBI servers"
6. Settings → Hindi toggle → "Accessible to 600M Hindi speakers"
```

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| UI | Vanilla HTML/CSS/JS | Zero dependencies, works on any browser |
| Encryption | Web Crypto API | Native browser — no library needed |
| Storage | IndexedDB | Offline-first, 50MB+ on device |
| Offline | Service Worker | Cache-first, works on 2G |
| Fonts | Google Fonts (Outfit + Inter) | Modern, readable, free |
| Auth | PBKDF2 + AES-GCM | Industry-standard key derivation |
| ML | Welford's Algorithm | Online stats — no model file needed |

---

## 📊 Security Architecture

```
User PIN
    │
    ▼
PBKDF2 (SHA-256, 100k iterations, random salt)
    │
    ▼
AES-256-GCM Key
    │
    ├──► Encrypt transaction data → Stored in IndexedDB
    │
    └──► Transaction Hash (SHA-256) → Verification code

Fraud Engine:
  Transaction → Rule Engine (6 rules) → Risk Score
       ↓              ↓                      ↓
   Profile       Flag Details            0-30: ✅
   Update         (reason +              31-60: ⚠️
  (Welford)        weight)               61+: 🚨
```

---

## 🏆 SIH Problem Statement Alignment

| Expected Outcome | Delivered |
|-----------------|-----------|
| Reduce fraud by 20% | 6-rule engine with adaptive behavioural profiling |
| Simple authentication | PIN + OTP with brute-force protection |
| Compatible with low-end phones | <500KB, no framework, 2G-capable |
| Open-source encryption | Web Crypto API (browser built-in, FIPS-compliant) |
| ML for anomaly detection | Welford's online algorithm — no model file |
| Software prototype | ✅ Fully working MVP |

---

## 👤 Demo Account

Pre-loaded with 10 realistic transactions from a rural farming family in Uttar Pradesh:

- **Name:** Rajesh Kumar
- **Bank:** State Bank of India `••••4521`
- **Balance:** ₹45,750
- **History:** Farm supplies, electricity bill, medicine, insurance premium, school fees

---

## 📄 License

MIT — free to use, fork, and build upon.

---

*Built as a prototype for Smart India Hackathon (SIH) 2024 — Problem Statement: Cybersecurity Framework for Rural Digital Banking*
