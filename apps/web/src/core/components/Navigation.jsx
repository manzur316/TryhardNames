import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Bookmark, ChevronDown, Contact, Moon, Sun, Trophy, UserCircle, Users, X } from 'lucide-react';
import { useTheme } from '@/core/context/ThemeContext.jsx';
import { useAuth } from '@/core/hooks/useAuth.js';
import { getAccountNavigationState } from '@/core/routing/accountNavigation.js';
import { SiteBrand, nameGroups } from './SiteBrand.jsx';
import { communityEnabled } from '../../config/communityRelease.js';

export const Navigation = () => {
  const [open, setOpen] = useState(false);
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { isConfigured, session } = useAuth();
  const account = getAccountNavigationState({ isConfigured, session });
  const menu = useRef(null);
  const toggle = useRef(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    if (!open) return;
    const closeOutside = event => {
      if (!menu.current?.contains(event.target)) setOpen(false);
    };
    const escape = event => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <header className="th-nav-shell tn-header">
      <div className="tn-bar">
        <SiteBrand />
        <nav className="tn-tabs" aria-label="Main navigation">
          <NavLink to="/" end>Generator</NavLink>
          <NavLink to="/nickname-symbols">Symbols</NavLink>
          <NavLink to="/stylish-text-generator">Stylish Text</NavLink>
          <NavLink to="/gaming-passport" className="tn-passport-tab" aria-label="Gaming Passport"
            state={location.pathname === '/gaming-passport' ? undefined : { passportEntry: 'nav' }}>
            <Contact aria-hidden="true"/><span>Gaming&nbsp;</span>Passport
          </NavLink>
        </nav>
        <div className="tn-header-actions">
          <NavLink className="tn-icon" to="/favorites" aria-label="Saved picks" title="Saved picks">
            <Bookmark aria-hidden="true" />
          </NavLink>
          <button type="button" className="tn-icon" onClick={toggleDarkMode} aria-label="Toggle dark mode"
            aria-pressed={isDarkMode} title={isDarkMode ? 'Use light mode' : 'Use dark mode'}>
            {isDarkMode ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </button>
          <div ref={menu}>
            <button type="button" ref={toggle} className="tn-icon tn-toggle" onClick={() => setOpen(value => !value)}
              aria-label="Community and more" aria-expanded={open} aria-controls="tn-explore" title="Community and more">
              {open ? <X aria-hidden="true" /> : <Users aria-hidden="true" />}
              <span>Community</span><ChevronDown aria-hidden="true" />
            </button>
            <nav id="tn-explore" aria-label="Explore TryHardNames" hidden={!open}>
              <div className="tn-heading">
                Community
                {account && <Link to={account.href}><UserCircle aria-hidden="true" />{account.label}</Link>}
              </div>
              <NavLink to="/gaming-passport"><Contact aria-hidden="true" />Gaming Passport</NavLink>
              {communityEnabled && <NavLink to="/players"><Users aria-hidden="true" />Discover Players</NavLink>}
              {communityEnabled && <NavLink to="/leaderboards"><Trophy aria-hidden="true" />Leaderboards</NavLink>}
              <div className="tn-heading">More tools</div>
              <NavLink to="/duo-name-generator">Duo Name Generator</NavLink>
              <NavLink to="/clan-name-generator">Clan Name Generator</NavLink>
              <NavLink to="/gamer-bio-generator">Gamer Bio Generator</NavLink>
              {nameGroups.map(([label, links]) => (
                <details key={label}>
                  <summary>{label}<ChevronDown aria-hidden="true" /></summary>
                  {links.map(([to, text]) => <NavLink key={to} to={to} end>{text}</NavLink>)}
                </details>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
};
