import React, { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bookmark, Check, ChevronDown, Languages, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';
import { languages, localizedPath, localizedRoutes } from '../../seo/locales.js';
import { SiteBrand } from './SiteBrand.jsx';

const labels = {
  'pt-BR': {
    stylish: 'Letras', symbols: 'Símbolos',
    home: 'Gerador', saved: 'Favoritos', theme: 'Modo escuro', about: 'Sobre nós',
    contact: 'Contato', privacy: 'Privacidade', terms: 'Termos de uso',
  },
  fr: {
    stylish: 'Polices', symbols: 'Symboles',
    home: 'Générateur', saved: 'Favoris', theme: 'Mode sombre', about: 'À propos',
    contact: 'Contact', privacy: 'Confidentialité', terms: 'Conditions',
  },
  de: {
    stylish: 'Schriften', symbols: 'Symbole',
    home: 'Generator', saved: 'Favoriten', theme: 'Dunkler Modus', about: 'Über uns',
    contact: 'Kontakt', privacy: 'Datenschutz', terms: 'Nutzungsbedingungen',
  },
  es: {
    stylish: 'Letras', symbols: 'Símbolos',
    home: 'Generador', saved: 'Favoritos', theme: 'Modo oscuro', about: 'Nosotros',
    contact: 'Contacto', privacy: 'Privacidad', terms: 'Términos',
  },
  it: {
    home: 'Generatore', stylish: 'Scritte', symbols: 'Simboli', saved: 'Preferiti', theme: 'Tema scuro',
    about: 'Chi siamo', contact: 'Contatti', privacy: 'Privacy', terms: 'Termini di servizio',
  },
  tr: {
    home: 'Nick üret', stylish: 'Yazılar', symbols: 'Semboller', saved: 'Favoriler', theme: 'Koyu tema',
    about: 'Hakkımızda', contact: 'İletişim', privacy: 'Gizlilik', terms: 'Kullanım koşulları',
  },
  id: {
    home: 'Buat nama', stylish: 'Font', symbols: 'Simbol', saved: 'Favorit', theme: 'Mode gelap',
    about: 'Tentang kami', contact: 'Kontak', privacy: 'Privasi', terms: 'Ketentuan layanan',
  },
  pl: {
    home: 'Generator', stylish: 'Czcionki', symbols: 'Symbole', saved: 'Ulubione', theme: 'Tryb ciemny',
    about: 'O nas', contact: 'Kontakt', privacy: 'Prywatność', terms: 'Warunki korzystania',
  },
};

const tabs = {
  fortnite: 'Fortnite', 'roblox-rivals': 'Roblox Rivals', valorant: 'Valorant',
  'free-fire': 'Free Fire', roblox: 'Roblox',
};

export function LanguageLinks({ route: { lang, paths } }) {
  const menu = useRef(null);
  useEffect(() => {
    const element = menu.current;
    const closeOutside = event => {
      if (!element.contains(event.target)) element.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);
  function dismiss(event) {
    if (event.key !== 'Escape' || !menu.current.open) return;
    menu.current.open = false;
    menu.current.querySelector('summary').focus();
  }
  return <nav className="tn-languages" aria-label={languages[lang].label}>
    <details ref={menu} onKeyDown={dismiss} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}>
      <summary>
        <Languages size={17} aria-hidden="true" />
        {languages[lang].name}
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <div className="tn-language-options">
        {Object.entries(paths).map(([code, path]) =>
          <NavLink key={code} end to={path} lang={code} hrefLang={code} onClick={() => { menu.current.open = false; }}>
            {languages[code].name}
            {code === lang && <Check size={16} aria-hidden="true" />}
          </NavLink>
        )}
      </div>
    </details>
  </nav>;
}

export function LocalHeader({ route: { lang } }) {
  const t = labels[lang];
  const { isDarkMode, toggleDarkMode } = useTheme();
  return <header className="th-nav-shell tn-header tn-local-header" lang={lang}>
    <div className="tn-bar">
      <SiteBrand home={localizedPath(lang, 'home')} label={'TryHardNames · ' + t.home} />
      <nav className="tn-tabs tn-local-tabs" aria-label={t.home}>
        {localizedRoutes.filter(route => route.lang === lang).map(({ path, key }) =>
          <NavLink key={key} to={path} end>{tabs[key] || t[key]}</NavLink>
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
