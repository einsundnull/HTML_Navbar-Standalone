/**
 * navbar.js — Universal Navbar (Standalone-Modul)
 *
 * Konfiguration: NavbarConfig (navbar-config.js)
 * Optionale Deps: Auth, ProfileStore, AppService,
 *                 CurrencyService, TimezoneService, WalletPanel
 * Stubs falls nicht vorhanden: navbar-stubs.js
 *
 * Aufruf: Navbar.init(activePage, options)
 * options (optional): {
 *   user:      object  — { uid, name, role } — überschreibt Auth.current()
 *   loginBtn:  { label, onClick }  — für unauthentifizierte Seiten
 *   signupBtn: { label, onClick }
 *   viewerUid: string — explizite Session-UID (z.B. profile-view)
 * }
 *
 * Regeln: var only, function(){}, no arrow functions,
 *         no template literals, no ?. or ??
 */

var Navbar = {

  /* ── Fallback-Menüeinträge (NavbarConfig überschreibt diese) ── */
  _menuItems: {
    admin:   [],
    teacher: [],
    student: []
  },

  _links: { admin: [], teacher: [], student: [] },

  _WELCOME_KEY: 'navbar_welcome_seen',

  /* ── Hilfsfunktionen für optionale Dependencies ──────────── */
  _cfg: function() {
    return (typeof NavbarConfig !== 'undefined') ? NavbarConfig : {};
  },
  _menuFor: function(role) {
    var cfg = this._cfg();
    if (cfg.menuItems && cfg.menuItems[role]) { return cfg.menuItems[role]; }
    return this._menuItems[role] || [];
  },
  _appName: function() {
    var cfg = this._cfg();
    return (cfg.appName) ? cfg.appName : 'App';
  },
  _homeUrl: function() {
    var cfg = this._cfg();
    return (cfg.homeUrl) ? cfg.homeUrl : './index.html';
  },
  _i18n: function(key) {
    var cfg = this._cfg();
    var defaults = {
      signOut:      'Abmelden',
      welcomeTitle: 'Willkommen!',
      welcomeBody:  'Füll dein Profil aus.',
      welcomeBtn:   'Profil ausfüllen',
      welcomeSkip:  'Später'
    };
    if (cfg.i18n && cfg.i18n[key]) { return cfg.i18n[key]; }
    return defaults[key] || key;
  },
  _feat: function(name) {
    var cfg = this._cfg();
    if (!cfg.features) { return true; }
    return cfg.features[name] !== false;
  },
  _getDisplayName: function(uid) {
    if (typeof ProfileStore !== 'undefined' && ProfileStore.getDisplayName) {
      return ProfileStore.getDisplayName(uid) || uid || 'User';
    }
    if (this._user && this._user.name) { return this._user.name; }
    return uid || 'User';
  },
  _resolveUser: function(options) {
    /* Priority: options.viewerUid > options.user > Auth.current() */
    if (options.viewerUid) {
      if (typeof AppService !== 'undefined' && AppService.getUserSync) {
        return AppService.getUserSync(decodeURIComponent(options.viewerUid)) || null;
      }
      return null;
    }
    if (options.user) { return options.user; }
    if (typeof Auth !== 'undefined' && Auth.current) { return Auth.current(); }
    return null;
  },

  /* ── init ──────────────────────────────────────────────────── */
  init: function(activePage, options) {
    var self     = this;
    self._options    = options || {};
    self._user       = self._resolveUser(self._options);
    self._activePage = activePage;
    self._uid        = self._user ? encodeURIComponent(self._user.uid) : '';

    self._build();
    self._bindHamburger();
    self._bindScrollBehavior();

    if (self._user && self._user.role === 'teacher' && self._feat('welcomeDialog')) {
      self._maybeShowWelcome();
    }
  },

  /* ── Build ─────────────────────────────────────────────────── */
  _build: function() {
    var self = this;
    var user = self._user;

    var nav = document.createElement('nav');
    nav.className = 'navbar';
    nav.id        = 'main-navbar';

    /* Nav links (aktuell leer — aktivierbar über _links in NavbarConfig) */
    var linksHTML = '';
    if (user) {
      var roleLinks = self._links[user.role] || [];
      for (var i = 0; i < roleLinks.length; i++) {
        var l       = roleLinks[i];
        var href    = l.href + (self._uid ? '?uid=' + self._uid : '');
        var isAct   = (self._activePage === l.page) ? ' active' : '';
        linksHTML  += '<a class="navbar-link' + isAct + '" href="' + href + '">' + l.label + '</a>';
      }
    }

    /* Auth-Buttons für unauthentifizierte Seiten */
    var loginBtnHTML  = '';
    var signupBtnHTML = '';
    if (!user && self._options.loginBtn) {
      var ll = self._options.loginBtn.label || 'Anmelden';
      loginBtnHTML = '<button class="btn btn-ghost btn-sm navbar-auth-btn" id="navbar-login-btn">' + ll + '</button>';
    }
    if (!user && self._options.signupBtn) {
      var sl = self._options.signupBtn.label || 'Registrieren';
      signupBtnHTML = '<button class="btn btn-secondary btn-sm navbar-auth-btn" id="navbar-signup-btn">' + sl + '</button>';
    }

    nav.innerHTML =
      '<div class="navbar-inner">' +
        '<a class="navbar-brand" href="' + self._homeUrl() + '">' +
          '<svg width="18" height="18" viewBox="0 0 20 20" fill="none">' +
            '<rect x="1" y="1" width="18" height="18" rx="4" stroke="currentColor" stroke-width="1.5"/>' +
            '<path d="M6 10h8M10 6v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
          '</svg>' +
          self._appName() +
        '</a>' +
        '<div class="navbar-links">' + linksHTML + '</div>' +
        '<div class="navbar-right">' +
          (user && self._feat('wallet') ?
            '<a class="navbar-wallet-badge" id="navbar-wallet-badge" href="./wallet.html?uid=' + (self._uid || '') + '" aria-label="Wallet">' +
              '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1" y="4" width="14" height="10" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M1 8h14" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="11" r="1" fill="currentColor"/></svg>' +
              '<span id="navbar-wallet-amount">…</span>' +
            '</a>'
          : '') +
          '<div class="navbar-selects-desktop">' + self._buildCurrencyDropdown(user) + '</div>' +
          loginBtnHTML +
          signupBtnHTML +
          (user ?
            '<div class="navbar-hamburger-wrap">' +
              '<button class="navbar-hamburger" id="navbar-hamburger" aria-label="Menü öffnen" aria-expanded="false" aria-haspopup="true">' +
                '<span class="navbar-hamburger-bar"></span>' +
                '<span class="navbar-hamburger-bar"></span>' +
                '<span class="navbar-hamburger-bar"></span>' +
              '</button>' +
            '</div>'
          : '') +
        '</div>' +
      '</div>';

    document.body.insertBefore(nav, document.body.firstChild);

    /* Sub-Bar: Landing page only */
    if (self._activePage === 'landing') {
      var subBar    = document.createElement('div');
      subBar.className = 'navbar-subbar';
      subBar.id        = 'navbar-subbar';
      subBar.innerHTML = self._buildSubBar();
      document.body.insertBefore(subBar, nav.nextSibling);
      self._bindSubBar();
    }

    /* Drawer overlay + panel */
    var overlay    = document.createElement('div');
    overlay.className = 'navbar-drawer-overlay';
    overlay.id        = 'navbar-drawer-overlay';
    document.body.appendChild(overlay);

    var drawer    = document.createElement('div');
    drawer.className = 'navbar-dropdown';
    drawer.id        = 'navbar-dropdown';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = self._buildDropdownItems();
    document.body.appendChild(drawer);

    if (self._options.loginBtn && self._options.loginBtn.onClick) {
      var lBtn = document.getElementById('navbar-login-btn');
      if (lBtn) { lBtn.addEventListener('click', self._options.loginBtn.onClick); }
    }
    if (self._options.signupBtn && self._options.signupBtn.onClick) {
      var sBtn = document.getElementById('navbar-signup-btn');
      if (sBtn) { sBtn.addEventListener('click', self._options.signupBtn.onClick); }
    }

    self._bindCurrencyDropdown();

    /* Wallet-Badge befüllen */
    if (user && self._feat('wallet') && typeof AppService !== 'undefined' && AppService.getWallet) {
      function _fillNavBadge() {
        AppService.getWallet(user.uid, function(err, wallet) {
          var el = document.getElementById('navbar-wallet-amount');
          if (!el) { return; }
          if (err || !wallet) { el.textContent = '—'; return; }
          var bal = parseFloat(wallet.balance);
          if (typeof CurrencyService !== 'undefined' && CurrencyService.getUserCurrency) {
            var code = CurrencyService.getUserCurrency(user.uid);
            var sym  = CurrencyService.getSymbol(code);
            el.textContent = sym + bal.toFixed(2).replace('.', ',');
          } else {
            el.textContent = bal.toFixed(2).replace('.', ',') + ' €';
          }
        });
      }
      if (typeof CurrencyService !== 'undefined' && CurrencyService.onReady) {
        CurrencyService.onReady(_fillNavBadge);
      } else {
        _fillNavBadge();
      }
    }
  },

  /* ── Drawer Items ──────────────────────────────────────────── */
  _buildDropdownItems: function() {
    var self  = this;
    var user  = self._user;
    if (!user) { return ''; }

    var items     = self._menuFor(user.role);
    var roleLabel = { admin: 'Admin', teacher: 'Lehrer', student: 'Schüler' };
    var initials  = self._getDisplayName(user.uid).slice(0, 2).toUpperCase();
    var avatarHTML = '<div class="avatar-initials avatar-md avatar-role-' + user.role + '">' + initials + '</div>';

    var html =
      '<div class="navbar-dropdown-header">' +
        '<button class="navbar-drawer-close" id="navbar-drawer-close" aria-label="Menü schließen">' +
          '<svg width="14" height="14" viewBox="0 0 16 16" fill="none">' +
            '<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
          '</svg>' +
        '</button>' +
        '<div class="navbar-dropdown-avatar">' + avatarHTML + '</div>' +
        '<div class="navbar-dropdown-user">' +
          '<span class="navbar-dropdown-username" id="navbar-dropdown-username">' +
            self._getDisplayName(user.uid) +
          '</span>' +
          '<span class="navbar-dropdown-role">' + (roleLabel[user.role] || user.role) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="navbar-dropdown-scroll">';

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var href = item.href;
      if (item.profileUid && self._uid) {
        href = item.href + '?uid=' + self._uid + '&viewer=' + self._uid;
      } else if (item.uidParam && self._uid) {
        href = href + '?uid=' + self._uid;
      }
      if (item.ownerParam && self._uid) {
        href = href + '&owner=' + self._uid;
      }
      html +=
        '<a class="navbar-dropdown-item" href="' + href + '">' +
          self._buildIcon(item.icon) +
          '<span>' + item.label + '</span>' +
        '</a>';
    }

    html += '</div>';
    html += '<div class="navbar-dropdown-settings">';
    html += self._buildDrawerCurrencyRow();
    html += self._buildDrawerLangRow();
    if (self._feat('timezone')) { html += self._buildDrawerTimezoneRow(); }
    html += '</div>';
    html +=
      '<div class="navbar-dropdown-footer">' +
        '<button class="navbar-dropdown-item navbar-dropdown-logout" id="navbar-dropdown-logout">' +
          self._buildIcon('logout') +
          '<span>' + self._i18n('signOut') + '</span>' +
        '</button>' +
      '</div>';

    return html;
  },

  /* ── Currency Dropdown (Desktop Pills) ─────────────────────── */
  _buildCurrencyDropdown: function(user) {
    var self       = this;
    if (!self._feat('currency')) { return ''; }
    if (typeof CurrencyService === 'undefined') { return ''; }
    var uid        = user ? user.uid : null;
    var current    = CurrencyService.getUserCurrency(uid);
    var sym        = CurrencyService.getSymbol(current);
    var currencies = CurrencyService.getSupportedCurrencies();
    var currOpts   = '';
    for (var i = 0; i < currencies.length; i++) {
      var c   = currencies[i];
      var sel = c.code === current;
      currOpts +=
        '<button class="navbar-select-option' + (sel ? ' is-selected' : '') + '"' +
          ' data-currency="' + c.code + '" aria-selected="' + sel + '" role="option">' +
          '<span class="navbar-select-flag">' + c.flag + '</span>' +
          '<span class="navbar-select-code">' + c.code + '</span>' +
          '<span class="navbar-select-name">' + c.name + '</span>' +
        '</button>';
    }
    return (
      '<div class="navbar-select-wrap" id="navbar-currency-wrap">' +
        '<button class="navbar-select-btn" id="navbar-currency-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Währung">' +
          '<span class="navbar-select-val" id="navbar-currency-symbol">' + sym + '</span>' +
          '<svg class="navbar-select-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>' +
        '<div class="navbar-select-dropdown is-hidden" id="navbar-currency-dropdown" role="listbox">' +
          currOpts +
        '</div>' +
      '</div>'
    );
  },

  /* ── Drawer Currency Row ───────────────────────────────────── */
  _buildDrawerCurrencyRow: function() {
    if (typeof CurrencyService === 'undefined') { return ''; }
    var self      = this;
    var uid       = self._user ? self._user.uid : null;
    var current   = CurrencyService.getUserCurrency(uid);
    var sym       = CurrencyService.getSymbol(current);
    var currencies = CurrencyService.getSupportedCurrencies();
    var currOpts  = '';
    for (var i = 0; i < currencies.length; i++) {
      var c = currencies[i]; var sel = c.code === current;
      currOpts +=
        '<button class="navbar-select-option' + (sel ? ' is-selected' : '') + '" data-currency="' + c.code + '" aria-selected="' + sel + '" role="option">' +
          '<span class="navbar-select-flag">' + c.flag + '</span>' +
          '<span class="navbar-select-code">' + c.code + '</span>' +
          '<span class="navbar-select-name">' + c.name + '</span>' +
        '</button>';
    }
    return (
      '<div class="navbar-drawer-setting-wrap" id="navbar-drawer-currency-wrap">' +
        '<button class="navbar-drawer-plain-btn" id="navbar-drawer-currency-btn" aria-haspopup="listbox" aria-expanded="false">' +
          '<span id="navbar-drawer-currency-val">' + sym + ' ' + current + '</span>' +
          '<svg class="navbar-drawer-plain-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>' +
        '<div class="navbar-select-dropdown navbar-drawer-select-dropdown is-hidden" id="navbar-drawer-currency-dropdown" role="listbox">' +
          currOpts +
        '</div>' +
      '</div>'
    );
  },

  /* ── Drawer Language Row ───────────────────────────────────── */
  _buildDrawerLangRow: function() {
    return (
      '<div class="navbar-drawer-setting-wrap" id="navbar-drawer-lang-wrap">' +
        '<button class="navbar-drawer-plain-btn" id="navbar-drawer-lang-btn" aria-haspopup="listbox" aria-expanded="false">' +
          '<span id="navbar-drawer-lang-val">DE</span>' +
          '<svg class="navbar-drawer-plain-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>' +
        '<div class="navbar-select-dropdown navbar-drawer-select-dropdown is-hidden" id="navbar-drawer-lang-dropdown" role="listbox">' +
          '<button class="navbar-select-option is-selected" data-lang="de" aria-selected="true" role="option">' +
            '<span class="navbar-select-flag">&#127465;&#127466;</span>' +
            '<span class="navbar-select-code">DE</span>' +
            '<span class="navbar-select-name">Deutsch</span>' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  },

  /* ── Drawer Timezone Row ───────────────────────────────────── */
  _buildDrawerTimezoneRow: function() {
    if (typeof TimezoneService === 'undefined') { return ''; }
    var self    = this;
    var uid     = self._user ? self._user.uid : null;
    var current = TimezoneService.getUserTimezone(uid);
    var zones   = TimezoneService.TIMEZONES || [];
    var tzOpts  = '<button class="navbar-select-option" data-tz="" aria-selected="false" role="option"><span class="navbar-select-name">Browser-Zeitzone</span></button>';
    for (var i = 0; i < zones.length; i++) {
      var tz = zones[i][0]; var lbl = zones[i][1]; var sel = tz === current;
      tzOpts += '<button class="navbar-select-option' + (sel ? ' is-selected' : '') + '" data-tz="' + tz + '" aria-selected="' + sel + '" role="option"><span class="navbar-select-name">' + lbl + '</span></button>';
    }
    var tzLabel = current ? current.split('/').pop().replace(/_/g, ' ') : 'Auto';
    return (
      '<div class="navbar-drawer-setting-wrap" id="navbar-drawer-tz-wrap">' +
        '<button class="navbar-drawer-plain-btn" id="navbar-drawer-tz-btn" aria-haspopup="listbox" aria-expanded="false">' +
          '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.4"/><path d="M8 2c0 0-3 2-3 6s3 6 3 6M8 2c0 0 3 2 3 6s-3 6-3 6M2 8h12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' +
          '<span id="navbar-drawer-tz-val">' + tzLabel + '</span>' +
          '<svg class="navbar-drawer-plain-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>' +
        '<div class="navbar-select-dropdown navbar-drawer-select-dropdown is-hidden" id="navbar-drawer-tz-dropdown" role="listbox">' +
          tzOpts +
        '</div>' +
      '</div>'
    );
  },

  /* ── Sub-Bar (Landing, unauthenticated, mobile) ─────────────── */
  _buildSubBar: function() {
    if (typeof CurrencyService === 'undefined') { return ''; }
    var uid       = this._user ? this._user.uid : null;
    var current   = CurrencyService.getUserCurrency(uid);
    var sym       = CurrencyService.getSymbol(current);
    var currencies = CurrencyService.getSupportedCurrencies();
    var currOpts  = '';
    for (var i = 0; i < currencies.length; i++) {
      var c = currencies[i]; var sel = c.code === current;
      currOpts +=
        '<button class="navbar-select-option' + (sel ? ' is-selected' : '') + '" data-currency="' + c.code + '" aria-selected="' + sel + '" role="option">' +
          '<span class="navbar-select-flag">' + c.flag + '</span>' +
          '<span class="navbar-select-code">' + c.code + '</span>' +
          '<span class="navbar-select-name">' + c.name + '</span>' +
        '</button>';
    }
    return (
      '<div class="navbar-subbar-inner">' +
        '<div class="navbar-subbar-wrap" id="navbar-subbar-currency-wrap">' +
          '<button class="navbar-subbar-btn" id="navbar-subbar-currency-btn" aria-haspopup="listbox" aria-expanded="false">' +
            '<span id="navbar-subbar-currency-val">' + sym + ' ' + current + '</span>' +
            '<svg class="navbar-subbar-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<div class="navbar-select-dropdown is-hidden" id="navbar-subbar-currency-dropdown" role="listbox">' + currOpts + '</div>' +
        '</div>' +
        '<div class="navbar-subbar-wrap" id="navbar-subbar-lang-wrap">' +
          '<button class="navbar-subbar-btn" id="navbar-subbar-lang-btn" aria-haspopup="listbox" aria-expanded="false">' +
            '<span id="navbar-subbar-lang-val">DE</span>' +
            '<svg class="navbar-subbar-chevron" width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</button>' +
          '<div class="navbar-select-dropdown is-hidden" id="navbar-subbar-lang-dropdown" role="listbox">' +
            '<button class="navbar-select-option is-selected" data-lang="de" aria-selected="true" role="option"><span class="navbar-select-flag">&#127465;&#127466;</span><span class="navbar-select-code">DE</span><span class="navbar-select-name">Deutsch</span></button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  },

  _bindSubBar: function() {
    function _bindSubSelect(btnId, panelId, onSelect) {
      var btn = document.getElementById(btnId);
      var panel = document.getElementById(panelId);
      var wrap = btn ? btn.parentNode : null;
      if (!btn || !panel) { return; }
      function close() { panel.classList.add('is-hidden'); btn.setAttribute('aria-expanded', 'false'); }
      function open()  { panel.classList.remove('is-hidden'); btn.setAttribute('aria-expanded', 'true'); }
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (!panel.classList.contains('is-hidden')) { close(); return; }
        var allP = document.querySelectorAll('.navbar-select-dropdown');
        for (var p = 0; p < allP.length; p++) { allP[p].classList.add('is-hidden'); }
        open();
      });
      document.addEventListener('click', function(e) { if (wrap && !wrap.contains(e.target)) { close(); } });
      panel.addEventListener('click', function(e) {
        var opt = null; var t = e.target;
        while (t && t !== panel) { if (t.classList && t.classList.contains('navbar-select-option')) { opt = t; break; } t = t.parentNode; }
        if (!opt) { return; }
        close(); onSelect(opt);
      });
    }
    _bindSubSelect('navbar-subbar-currency-btn', 'navbar-subbar-currency-dropdown', function(opt) {
      var code = opt.getAttribute('data-currency');
      if (!code) { return; }
      if (typeof CurrencyService !== 'undefined') { CurrencyService.setGuestCurrency(code, null); }
      var val = document.getElementById('navbar-subbar-currency-val');
      if (val && typeof CurrencyService !== 'undefined') { val.textContent = CurrencyService.getSymbol(code) + ' ' + code; }
      var opts = document.querySelectorAll('#navbar-subbar-currency-dropdown .navbar-select-option');
      for (var i = 0; i < opts.length; i++) {
        var sel = opts[i].getAttribute('data-currency') === code;
        opts[i].classList.toggle('is-selected', sel); opts[i].setAttribute('aria-selected', sel ? 'true' : 'false');
      }
    });
    _bindSubSelect('navbar-subbar-lang-btn', 'navbar-subbar-lang-dropdown', function(opt) {
      var lang = opt.getAttribute('data-lang');
      var val = document.getElementById('navbar-subbar-lang-val');
      if (val && lang) { val.textContent = lang.toUpperCase(); }
    });
  },

  /* ── Bind all Dropdowns ────────────────────────────────────── */
  _bindCurrencyDropdown: function() {
    var self = this;

    function _bindSelect(btnId, panelId, onSelect) {
      var btn   = document.getElementById(btnId);
      var panel = document.getElementById(panelId);
      var wrap  = btn ? btn.parentNode : null;
      if (!btn || !panel) { return; }
      function close() { panel.classList.add('is-hidden'); btn.setAttribute('aria-expanded', 'false'); }
      function open()  { panel.classList.remove('is-hidden'); btn.setAttribute('aria-expanded', 'true'); }
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        if (!panel.classList.contains('is-hidden')) { close(); return; }
        var allP = document.querySelectorAll('.navbar-select-dropdown');
        for (var p = 0; p < allP.length; p++) { allP[p].classList.add('is-hidden'); }
        var allB = document.querySelectorAll('.navbar-select-btn');
        for (var b = 0; b < allB.length; b++) { allB[b].setAttribute('aria-expanded', 'false'); }
        open();
      });
      document.addEventListener('click', function(e) { if (wrap && !wrap.contains(e.target)) { close(); } });
      panel.addEventListener('click', function(e) {
        var opt = null; var t = e.target;
        while (t && t !== panel) { if (t.classList && t.classList.contains('navbar-select-option')) { opt = t; break; } t = t.parentNode; }
        if (!opt) { return; }
        close(); onSelect(opt);
      });
    }

    /* Desktop Währung */
    _bindSelect('navbar-currency-btn', 'navbar-currency-dropdown', function(opt) {
      var code = opt.getAttribute('data-currency');
      if (!code || typeof CurrencyService === 'undefined') { return; }
      CurrencyService.setGuestCurrency(code, self._uid || null);
      var sym = document.getElementById('navbar-currency-symbol');
      if (sym) { sym.textContent = CurrencyService.getSymbol(code); }
      var opts = document.querySelectorAll('#navbar-currency-dropdown .navbar-select-option');
      for (var i = 0; i < opts.length; i++) {
        var sel = opts[i].getAttribute('data-currency') === code;
        opts[i].classList.toggle('is-selected', sel); opts[i].setAttribute('aria-selected', sel ? 'true' : 'false');
      }
      if (typeof WalletPanel !== 'undefined' && WalletPanel.refresh) { WalletPanel.refresh(self._uid || null); }
    });

    /* Desktop Sprache */
    _bindSelect('navbar-lang-btn', 'navbar-lang-dropdown', function(opt) {
      var lang = opt.getAttribute('data-lang');
      var val = document.getElementById('navbar-lang-val');
      if (val && lang) { val.textContent = lang.toUpperCase(); }
    });

    /* Drawer Währung */
    _bindSelect('navbar-drawer-currency-btn', 'navbar-drawer-currency-dropdown', function(opt) {
      var code = opt.getAttribute('data-currency');
      if (!code || typeof CurrencyService === 'undefined') { return; }
      CurrencyService.setGuestCurrency(code, self._uid || null);
      var drawerVal = document.getElementById('navbar-drawer-currency-val');
      if (drawerVal) { drawerVal.textContent = CurrencyService.getSymbol(code) + ' ' + code; }
      var sym = document.getElementById('navbar-currency-symbol');
      if (sym) { sym.textContent = CurrencyService.getSymbol(code); }
      var opts = document.querySelectorAll('#navbar-drawer-currency-dropdown .navbar-select-option');
      for (var i = 0; i < opts.length; i++) {
        var sel = opts[i].getAttribute('data-currency') === code;
        opts[i].classList.toggle('is-selected', sel); opts[i].setAttribute('aria-selected', sel ? 'true' : 'false');
      }
      if (typeof WalletPanel !== 'undefined' && WalletPanel.refresh) { WalletPanel.refresh(self._uid || null); }
    });

    /* Drawer Sprache */
    _bindSelect('navbar-drawer-lang-btn', 'navbar-drawer-lang-dropdown', function(opt) {
      var lang = opt.getAttribute('data-lang');
      var drawerVal = document.getElementById('navbar-drawer-lang-val');
      if (drawerVal && lang) { drawerVal.textContent = lang.toUpperCase(); }
    });

    /* Drawer Timezone */
    if (document.getElementById('navbar-drawer-tz-btn')) {
      _bindSelect('navbar-drawer-tz-btn', 'navbar-drawer-tz-dropdown', function(opt) {
        var tz  = opt.getAttribute('data-tz') || '';
        var tzVal = document.getElementById('navbar-drawer-tz-val');
        if (tzVal) { tzVal.textContent = tz ? tz.split('/').pop().replace(/_/g, ' ') : 'Auto'; }
        var opts2 = document.querySelectorAll('#navbar-drawer-tz-dropdown .navbar-select-option');
        for (var j = 0; j < opts2.length; j++) {
          var sel2 = (opts2[j].getAttribute('data-tz') || '') === tz;
          opts2[j].classList.toggle('is-selected', sel2); opts2[j].setAttribute('aria-selected', sel2 ? 'true' : 'false');
        }
        if (typeof TimezoneService !== 'undefined') { TimezoneService.setUserTimezone && TimezoneService.setUserTimezone(self._user ? self._user.uid : null, tz); }
      });
    }
  },

  /* ── SVG Icons ─────────────────────────────────────────────── */
  _buildIcon: function(name) {
    var icons = {
      home:      '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M2 6.5L8 2l6 4.5V14a1 1 0 01-1 1H3a1 1 0 01-1-1V6.5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 15V9h4v6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      eye:       '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.5"/></svg>',
      edit:      '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M11 2l3 3-9 9H2v-3L11 2z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      logout:    '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M10 2h3a1 1 0 011 1v10a1 1 0 01-1 1h-3M7 11l4-4-4-4M11 8H3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      calendar:  '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><rect x="1" y="3" width="14" height="12" rx="1" stroke="currentColor" stroke-width="1.5"/><path d="M1 7h14M5 1v4M11 1v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
      catalog:   '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><circle cx="6" cy="6" r="4" stroke="currentColor" stroke-width="1.5"/><path d="M10 10l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
      wallet:    '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><rect x="1" y="4" width="14" height="10" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M1 8h14" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="11" r="1" fill="currentColor"/></svg>',
      finance:   '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><rect x="1" y="4" width="14" height="10" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M5 8h2m2 0h2M5 11h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5 1l3 3 3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      dashboard: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/></svg>',
      students:  '<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><circle cx="6" cy="5" r="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M1 13c0-2.5 2-4 5-4s5 1.5 5 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="5" r="2" stroke="currentColor" stroke-width="1.5"/><path d="M13.5 11.5c1 .5 1.5 1.3 1.5 2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
    };
    return icons[name] || '';
  },

  /* ── Hamburger ─────────────────────────────────────────────── */
  _bindHamburger: function() {
    var hamburger = document.getElementById('navbar-hamburger');
    var dropdown  = document.getElementById('navbar-dropdown');
    var overlay   = document.getElementById('navbar-drawer-overlay');
    var closeBtn  = document.getElementById('navbar-drawer-close');
    var logoutDd  = document.getElementById('navbar-dropdown-logout');
    if (!hamburger || !dropdown) { return; }

    hamburger.addEventListener('click', function(e) {
      e.stopPropagation();
      if (dropdown.classList.contains('is-open')) { Navbar._closeDropdown(); } else { Navbar._openDropdown(); }
    });
    if (overlay)  { overlay.addEventListener('click', function() { Navbar._closeDropdown(); }); }
    if (closeBtn) { closeBtn.addEventListener('click', function() { Navbar._closeDropdown(); }); }
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape') { Navbar._closeDropdown(); } });
    if (logoutDd) {
      logoutDd.addEventListener('click', function() {
        if (typeof Auth !== 'undefined' && Auth.logout) { Auth.logout(); }
        else { window.location.href = './index.html'; }
      });
    }
  },

  _openDropdown: function() {
    var hamburger = document.getElementById('navbar-hamburger');
    var dropdown  = document.getElementById('navbar-dropdown');
    var overlay   = document.getElementById('navbar-drawer-overlay');
    if (!dropdown) { return; }
    var nameEl = document.getElementById('navbar-dropdown-username');
    if (nameEl && this._user) { nameEl.textContent = this._getDisplayName(this._user.uid); }
    dropdown.classList.add('is-open');
    dropdown.setAttribute('aria-hidden', 'false');
    if (overlay)   { overlay.classList.add('is-open'); }
    if (hamburger) { hamburger.classList.add('is-open'); hamburger.setAttribute('aria-expanded', 'true'); }
    document.body.classList.add('overlay-open');
  },

  _closeDropdown: function() {
    var hamburger = document.getElementById('navbar-hamburger');
    var dropdown  = document.getElementById('navbar-dropdown');
    var overlay   = document.getElementById('navbar-drawer-overlay');
    if (!dropdown) { return; }
    dropdown.classList.remove('is-open');
    dropdown.setAttribute('aria-hidden', 'true');
    if (overlay)   { overlay.classList.remove('is-open'); }
    if (hamburger) { hamburger.classList.remove('is-open'); hamburger.setAttribute('aria-expanded', 'false'); }
    document.body.classList.remove('overlay-open');
  },

  /* ── Welcome Dialog ────────────────────────────────────────── */
  _maybeShowWelcome: function() {
    var self = this;
    var user = self._user;
    if (!user) { return; }
    var path = window.location.pathname;
    if (path.indexOf('profile-edit') !== -1 || path.indexOf('profile-view') !== -1) { return; }
    try {
      if (localStorage.getItem(self._WELCOME_KEY + '_' + user.uid)) { return; }
    } catch(e) { return; }
    var profile = null;
    try {
      if (typeof ProfileStore !== 'undefined' && ProfileStore.get) { profile = ProfileStore.get(user.uid); }
    } catch(e) {}
    if (profile && profile.bio && profile.pricePerHalfHour) { return; }
    setTimeout(function() { self._showWelcomeDialog(); }, 600);
  },

  _showWelcomeDialog: function() {
    var self = this;
    var user = self._user;
    var uid  = self._uid;

    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id        = 'welcome-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    overlay.innerHTML =
      '<div class="modal welcome-modal">' +
        '<div class="welcome-modal-icon">' +
          '<svg width="32" height="32" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="8" fill="var(--color-900)"/><path d="M10 16h12M16 10v12" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>' +
        '</div>' +
        '<h2 class="modal-title welcome-modal-title">' + self._i18n('welcomeTitle') + '</h2>' +
        '<p class="welcome-modal-body">' + self._i18n('welcomeBody') + '</p>' +
        '<div class="modal-footer">' +
          '<button class="btn btn-ghost btn-sm" id="welcome-skip">' + self._i18n('welcomeSkip') + '</button>' +
          '<a class="btn btn-primary" id="welcome-go" href="./profile-edit.html' + (uid ? '?uid=' + uid + '&owner=' + uid : '') + '">' + self._i18n('welcomeBtn') + '</a>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);

    function dismiss() {
      overlay.remove();
      try { localStorage.setItem(self._WELCOME_KEY + '_' + user.uid, '1'); } catch(e) {}
    }

    document.getElementById('welcome-skip').addEventListener('click', dismiss);
    var goBtn = document.getElementById('welcome-go');
    if (goBtn) { goBtn.addEventListener('click', dismiss); }
    overlay.addEventListener('click', function(e) { if (e.target === overlay) { dismiss(); } });
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { dismiss(); document.removeEventListener('keydown', esc); }
    });
  },

  /* ── Scroll-Hide Behavior ──────────────────────────────────── */
  _bindScrollBehavior: function() {
    var nav = document.getElementById('main-navbar');
    if (!nav) { return; }
    var lastY = window.pageYOffset || 0;
    var hidden = false;
    var THRESHOLD = 6;
    var ticking = false;

    function update() {
      var currentY = window.pageYOffset || 0;
      var delta    = currentY - lastY;
      if (currentY <= 4) {
        if (hidden) { nav.classList.remove('navbar-hidden'); document.body.classList.remove('navbar-is-hidden'); hidden = false; }
        lastY = currentY; ticking = false; return;
      }
      var dropdown = document.getElementById('navbar-dropdown');
      if (dropdown && dropdown.classList.contains('is-open')) { lastY = currentY; ticking = false; return; }
      if (delta > THRESHOLD && !hidden) {
        nav.classList.add('navbar-hidden'); document.body.classList.add('navbar-is-hidden'); hidden = true;
      } else if (delta < -THRESHOLD && hidden) {
        nav.classList.remove('navbar-hidden'); document.body.classList.remove('navbar-is-hidden'); hidden = false;
      }
      lastY = currentY; ticking = false;
    }

    window.addEventListener('scroll', function() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  }

};

/* ── Public API ── */
Navbar.updateTimezone = function(tz) {
  var tzVal = document.getElementById('navbar-drawer-tz-val');
  if (tzVal) { tzVal.textContent = tz ? tz.split('/').pop().replace(/_/g, ' ') : 'Auto'; }
  var opts = document.querySelectorAll('#navbar-drawer-tz-dropdown .navbar-select-option');
  for (var i = 0; i < opts.length; i++) {
    var sel = (opts[i].getAttribute('data-tz') || '') === (tz || '');
    opts[i].classList.toggle('is-selected', sel);
    opts[i].setAttribute('aria-selected', sel ? 'true' : 'false');
  }
};

window.Navbar = Navbar;
