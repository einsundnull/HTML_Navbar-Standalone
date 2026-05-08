/**
 * navbar-config.js — Einzige Datei die pro Projekt angepasst wird.
 *
 * Kopiere diese Datei in dein Projekt und passe die Werte an.
 * Lade sie VOR navbar.js.
 *
 * Regeln: var only, function(){}, no arrow functions,
 *         no template literals, no ?. or ??
 */

var NavbarConfig = {

  /* ── Branding ────────────────────────────────────────────── */
  appName: 'BookingSystem',
  homeUrl: './index.html',

  /* ── Features ────────────────────────────────────────────── */
  features: {
    wallet:        true,   /* Wallet-Badge in Navbar anzeigen */
    currency:      true,   /* Währungs-Dropdown anzeigen      */
    timezone:      true,   /* Timezone-Selector im Drawer     */
    welcomeDialog: true    /* Welcome-Dialog für neue Teacher  */
  },

  /* ── Hamburger-Menü pro Rolle ────────────────────────────── */
  /* Felder:
     label      — Anzeigetext
     href       — Ziel-URL
     icon       — Icon-Name (siehe _buildIcon in navbar.js)
                  Verfügbar: home, eye, edit, logout, calendar,
                  catalog, wallet, finance, dashboard, students
     uidParam   — true: ?uid=<session-uid> an href anhängen
     profileUid — true: ?uid=<uid>&viewer=<uid> anhängen
     ownerParam — true: zusätzlich &owner=<uid> anhängen       */
  menuItems: {

    admin: [
      { label: 'Home',   href: './index.html',  icon: 'home'   },
      { label: 'Wallet', href: './wallet.html',  icon: 'wallet', uidParam: true }
    ],

    teacher: [
      { label: 'Home',              href: './index.html',          icon: 'home'      },
      { label: 'Dashboard',         href: './dashboard.html',      icon: 'dashboard', uidParam: true },
      { label: 'Kalender',          href: './teacher.html',        icon: 'calendar',  uidParam: true },
      { label: 'Meine Schüler',     href: './my-students.html',    icon: 'students',  uidParam: true },
      { label: 'Wallet',            href: './wallet.html',         icon: 'wallet',    uidParam: true },
      { label: 'Profil ansehen',    href: './profile-view.html',   icon: 'eye',       uidParam: true, profileUid: true },
      { label: 'Profil bearbeiten', href: './profile-edit.html',   icon: 'edit',      uidParam: true, ownerParam: true }
    ],

    student: [
      { label: 'Home',              href: './index.html',          icon: 'home'    },
      { label: 'Dashboard',         href: './dashboard.html',      icon: 'dashboard', uidParam: true },
      { label: 'Katalog',           href: './catalog.html',        icon: 'catalog',  uidParam: true },
      { label: 'Kalender',          href: './student.html',        icon: 'calendar', uidParam: true },
      { label: 'Wallet',            href: './wallet.html',         icon: 'wallet',   uidParam: true },
      { label: 'Profil ansehen',    href: './profile-view.html',   icon: 'eye',      uidParam: true, profileUid: true },
      { label: 'Profil bearbeiten', href: './profile-edit.html',   icon: 'edit',     uidParam: true, ownerParam: true }
    ]

  },

  /* ── i18n ─────────────────────────────────────────────────── */
  i18n: {
    signOut:      'Abmelden',
    welcomeTitle: 'Willkommen!',
    welcomeBody:  'Füll dein Profil aus, damit Nutzer dich finden können.',
    welcomeBtn:   'Profil ausfüllen',
    welcomeSkip:  'Später'
  }

};

window.NavbarConfig = NavbarConfig;
