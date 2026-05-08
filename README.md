# Navbar Module

Portables Navbar-Modul. Kopiere das Verzeichnis in jedes Projekt
und passe `navbar-config.js` an.

## Dateien

| Datei              | Aufgabe                                              |
|--------------------|------------------------------------------------------|
| `navbar.css`       | Alle Styles (inkl. Token-Fallbacks, kein externes CSS nötig) |
| `navbar-config.js` | **Hier anpassen:** App-Name, Home-URL, Menüeinträge  |
| `navbar-stubs.js`  | Leere Stubs für optionale Deps (nur einbinden wenn nötig) |
| `navbar.js`        | Navbar-Klasse — nicht anfassen                       |
| `demo.html`        | Demo aller 4 Zustände (direkt als file:// öffenbar)  |

---

## Mindest-Einbindung (2 Dateien)

```html
<link rel="stylesheet" href="./navbar.css">
<script src="./navbar-config.js"></script>
<script src="./navbar-stubs.js"></script><!-- wenn keine echten Deps vorhanden -->
<script src="./navbar.js"></script>
```

Dann im eigenen JS (nach DOMContentLoaded oder am Ende von body):

```js
// Unauthentifiziert (Landing-Seite):
Navbar.init('landing', {
  loginBtn:  { label: 'Anmelden',     onClick: function() { /* ... */ } },
  signupBtn: { label: 'Registrieren', onClick: function() { /* ... */ } }
});

// Authentifiziert (alle anderen Seiten):
Navbar.init('teacher', {
  user: { uid: 'abc123', name: 'Maria Huber', role: 'teacher' }
});
```

---

## Mit echten Deps (kein navbar-stubs.js)

Wenn dein Projekt eigene Implementierungen hat:

```html
<script src="./auth.js"></script>         <!-- muss Auth.current(), Auth.logout() haben -->
<script src="./profile-store.js"></script><!-- muss ProfileStore.getDisplayName(uid) haben -->
<script src="./currency-service.js"></script>
<script src="./timezone-service.js"></script>
<script src="./navbar-config.js"></script>
<script src="./navbar.js"></script>
```

`navbar.js` ruft `Auth.current()` automatisch auf — kein `options.user` nötig.

---

## navbar-config.js anpassen

```js
var NavbarConfig = {
  appName: 'MeinProjekt',       // Brand-Name in der Navbar
  homeUrl: './index.html',      // Ziel des Brand-Links

  features: {
    wallet:        false,       // Wallet-Badge ausblenden
    currency:      true,
    timezone:      false,
    welcomeDialog: false
  },

  menuItems: {
    admin:   [ { label: 'Dashboard', href: './admin.html', icon: 'dashboard' } ],
    teacher: [ { label: 'Home', href: './index.html', icon: 'home' } ],
    student: [ { label: 'Home', href: './index.html', icon: 'home' } ]
  },

  i18n: {
    signOut: 'Sign Out'         // Logout-Button-Text
  }
};
```

### Menüeintrag-Felder

| Feld          | Typ     | Beschreibung                                              |
|---------------|---------|-----------------------------------------------------------|
| `label`       | string  | Anzeigetext                                               |
| `href`        | string  | Ziel-URL                                                  |
| `icon`        | string  | Icon-Name: `home home eye edit logout calendar catalog wallet finance dashboard students` |
| `uidParam`    | boolean | `?uid=<session-uid>` an href anhängen                     |
| `profileUid`  | boolean | `?uid=<uid>&viewer=<uid>` (für Profilseiten)              |
| `ownerParam`  | boolean | zusätzlich `&owner=<uid>` anhängen                        |

---

## Navbar.init() Optionen

```js
Navbar.init(activePage, options)
```

| Parameter           | Typ     | Beschreibung                                          |
|---------------------|---------|-------------------------------------------------------|
| `activePage`        | string  | Markiert aktiven Nav-Link (z.B. `'teacher'`, `'landing'`) |
| `options.user`      | object  | `{ uid, name, role }` — überschreibt `Auth.current()`|
| `options.loginBtn`  | object  | `{ label, onClick }` — Login-Button (unauth)          |
| `options.signupBtn` | object  | `{ label, onClick }` — Signup-Button (unauth)         |
| `options.viewerUid` | string  | Explizite Session-UID (für Profil-Ansicht-Seiten)     |

---

## Body-Padding

`navbar.css` setzt `body { padding-top: 52px; }` damit der Seiteninhalt
nicht von der fixed Navbar überdeckt wird.

Wenn dein Projekt das bereits setzt: im `navbar.css` unter
`/* Body: Platz für fixed Navbar */` auskommentieren.

---

## Nur navbar.css — ohne navbar.css Tokens

`navbar.css` enthält alle benötigten CSS-Custom-Properties als `:root`-Fallbacks.
Das Modul funktioniert standalone ohne `tokens.css` oder `base.css`.

Wenn dein Projekt eigene Token-Werte hat (andere Farben, Abstände):
Definiere `--color-*`, `--neutral-*`, `--sp-*` etc. in deinem eigenen
`:root`-Block — deine Werte überschreiben die Fallbacks automatisch.
