# MY WEALTH — Personal Money Manager (v1.0)

A mobile-first, AI-inspired financial management prototype built with plain HTML, CSS and JavaScript. It is designed to run from SPCK Editor or any static web host.

## Included features
- Command Centre with recorded balance, income, expenses and savings allocations
- Add, search, filter and delete income/expense transactions
- Customizable income allocation plan with scenario calculator
- Savings goals and contributions
- Business revenue, costs and estimated profit tracker
- Rules-based Wealth Intelligence chat interface
- Short financial learning modules
- JSON export/import backup
- Responsive Android/tablet layout

## Run it
1. Extract the ZIP.
2. Open the `my-wealth` folder in SPCK Editor.
3. Open `index.html` in preview / browser.

No build tools, npm or terminal are required.

## Important limitations
This is the first functional local prototype. Data is saved in browser `localStorage` on the current device/browser. It does **not** yet include Firebase authentication, Firestore cloud sync, encrypted financial storage, multi-device access, real AI, bank/mobile-money connections or automatic transfers. The Wealth Intelligence assistant is a transparent rules-based helper, not a real AI model. Its suggestions are educational and not personalized financial, tax or investment advice.

Do not store highly sensitive information or rely on this prototype as your only financial record. Export backups regularly. Before public launch, add Firebase Authentication, Firestore security rules, per-user data ownership, validation, secure deployment and privacy/legal review. Never put Firebase Admin credentials or private service keys in browser code.

## Next development milestone
Firebase multi-user architecture:
- Firebase Authentication
- Firestore user-scoped transactions, goals, allocations and business records
- Strict rules so each user can read/write only their own data
- Admin console with role-based access
- Optional real AI connection through a secure backend (never expose API keys in frontend code)
