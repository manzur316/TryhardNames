import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bookmark, Languages, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { languages, localizedRoutes } from '../../seo/locales.js';
import { SiteBrand } from './SiteBrand.jsx';

const labels = {
  fr: {
    home: 'Générateur', saved: 'Favoris', theme: 'Mode sombre', about: 'À propos',
    contact: 'Contact', privacy: 'Confidentialité', terms: 'Conditions',
  },
  de: {
    home: 'Generator', saved: 'Favoriten', theme: 'Dunkler Modus', about: 'Über uns',
    contact: 'Kontakt', privacy: 'Datenschutz', terms: 'Nutzungsbedingungen',
  },
  es: {
    home: 'Generador', saved: 'Favoritos', theme: 'Modo oscuro', about: 'Nosotros',
    contact: 'Contacto', privacy: 'Privacidad', terms: 'Términos',
  },
};

const games = { fortnite: 'Fortnite', 'roblox-rivals': 'Roblox Rivals', valorant: 'Valorant' };

export function LanguageLinks({ route: { lang, paths } }) {
  return <nav className="tn-languages" aria-label={languages[lang].label}>
    <Languages size={17} aria-hidden="true" />
    {Object.entries(paths).map(([code, path]) =>
      <NavLink key={code} end to={path} lang={code} hrefLang={code}>{languages[code].name}</NavLink>
    )}
  </nav>;
}

export function LocalHeader({ route: { lang } }) {
  const t = labels[lang];
  const { isDarkMode, toggleDarkMode } = useTheme();
  return <header className="th-nav-shell tn-header">
    <div className="tn-bar">
      <SiteBrand home={'/' + lang} label={'TryHardNames · ' + t.home} />
      <nav className="tn-tabs tn-local-tabs" aria-label={t.home}>
        {localizedRoutes.filter(route => route.lang === lang).map(({ path, key }) =>
          <NavLink key={key} to={path} end>{games[key] || t.home}</NavLink>
        )}
      </nav>
      <div className="tn-header-actions">
        <Link className="tn-icon" to="/favorites" hrefLang="en" aria-label={t.saved + ' (EN)'} title={t.saved + ' (EN)'}>
          <Bookmark aria-hidden="true" />
        </Link>
        <button className="tn-icon" type="button" onClick={toggleDarkMode} aria-pressed={isDarkMode}
          aria-label={t.theme} title={t.theme}>
          {isDarkMode ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
        </button>
      </div>
    </div>
  </header>;
}

export function LocalFooter({ lang }) {
  const t = labels[lang];
  return <footer className="tn-footer tn-local-footer">
    <div className="tn-legal">
      <span>&copy; {new Date().getFullYear()} TryHardNames</span>
      <Link to="/about" hrefLang="en">{t.about} (EN)</Link>
      <Link to="/contact" hrefLang="en">{t.contact} (EN)</Link>
      <Link to="/privacy-policy" hrefLang="en">{t.privacy} (EN)</Link>
      <Link to="/terms-of-service" hrefLang="en">{t.terms} (EN)</Link>
    </div>
  </footer>;
}
