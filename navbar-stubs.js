/**
 * navbar-stubs.js — Leere Implementierungen optionaler Dependencies.
 *
 * Einbinden wenn das Zielprojekt CurrencyService, TimezoneService,
 * AppService oder ProfileStore NICHT hat.
 * Jeder Stub implementiert nur die Methoden, die navbar.js aufruft.
 *
 * NUR einbinden wenn die echte Implementierung fehlt.
 * Niemals beide gleichzeitig laden.
 *
 * Regeln: var only, function(){}, no arrow functions,
 *         no template literals, no ?. or ??
 */

/* ── Auth-Stub ───────────────────────────────────────────────
   Ersetze durch die echte Auth-Implementierung deines Projekts.
   navbar.js ruft: Auth.current(), Auth.logout()              */
if (typeof Auth === 'undefined') {
  var Auth = {
    current:  function() { return null; },
    logout:   function() { window.location.href = './index.html'; }
  };
  window.Auth = Auth;
}

/* ── ProfileStore-Stub ───────────────────────────────────────
   navbar.js ruft: ProfileStore.getDisplayName(uid), ProfileStore.get(uid) */
if (typeof ProfileStore === 'undefined') {
  var ProfileStore = {
    getDisplayName: function(uid) { return uid || 'User'; },
    get:            function(uid) { return null; }
  };
  window.ProfileStore = ProfileStore;
}

/* ── AppService-Stub ─────────────────────────────────────────
   navbar.js ruft: AppService.getUserSync(uid), AppService.getWallet(uid, cb) */
if (typeof AppService === 'undefined') {
  var AppService = {
    getUserSync: function(uid) { return null; },
    getWallet:   function(uid, cb) { if (cb) cb(new Error('stub'), null); }
  };
  window.AppService = AppService;
}

/* ── CurrencyService-Stub ────────────────────────────────────
   navbar.js ruft:
     CurrencyService.getUserCurrency(uid)
     CurrencyService.getSupportedCurrencies()
     CurrencyService.getSymbol(code)
     CurrencyService.setGuestCurrency(code, uid)
     CurrencyService.onReady(cb)                              */
if (typeof CurrencyService === 'undefined') {
  var CurrencyService = {
    getUserCurrency:      function(uid) { return 'EUR'; },
    getSupportedCurrencies: function() {
      return [
        { code: 'EUR', name: 'Euro',          flag: '🇪🇺' },
        { code: 'USD', name: 'US Dollar',     flag: '🇺🇸' },
        { code: 'GBP', name: 'British Pound', flag: '🇬🇧' }
      ];
    },
    getSymbol:            function(code) {
      var s = { EUR: '€', USD: '$', GBP: '£' };
      return s[code] || code;
    },
    setGuestCurrency:     function(code, uid) {},
    onReady:              function(cb) { if (cb) cb(); }
  };
  window.CurrencyService = CurrencyService;
}

/* ── TimezoneService-Stub ────────────────────────────────────
   navbar.js ruft:
     TimezoneService.getUserTimezone(uid)
     TimezoneService.TIMEZONES                                */
if (typeof TimezoneService === 'undefined') {
  var TimezoneService = {
    getUserTimezone: function(uid) { return ''; },
    TIMEZONES: [
      ['Europe/Berlin',     'Berlin (CET/CEST)'],
      ['Europe/London',     'London (GMT/BST)'],
      ['America/New_York',  'New York (ET)'],
      ['America/Los_Angeles','Los Angeles (PT)'],
      ['Asia/Tokyo',        'Tokyo (JST)']
    ]
  };
  window.TimezoneService = TimezoneService;
}

/* ── WalletPanel-Stub ────────────────────────────────────────
   navbar.js ruft: WalletPanel.refresh(uid)                  */
if (typeof WalletPanel === 'undefined') {
  var WalletPanel = {
    refresh: function(uid) {}
  };
  window.WalletPanel = WalletPanel;
}
