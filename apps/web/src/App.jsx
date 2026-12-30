
import React, { Suspense, lazy } from 'react';
import { communityEnabled } from './config/communityRelease.js';
import NameHighlightsPage from './pages/NameHighlightsPage.jsx';
import { Route, Routes, BrowserRouter as Router, useLocation } from 'react-router-dom';
import { localeForPath, localizedRoutes } from './seo/locales.js';
import './pages/localizedGenerator.css';
import './features/toolPreview.css';
import { LanguageLinks, LocalHeader, LocalFooter } from './core/components/LocaleNavigation.jsx';
import { ErrorBoundary } from '@/components/ErrorBoundary.jsx';
import ScrollToTop from '@/components/ScrollToTop.jsx';
import { Footer } from '@/core/components/Footer.jsx';
import { Toaster } from '@/components/ui/toaster.jsx';
import { FavoritesProvider } from '@/contexts/FavoritesContext.jsx';

// Core Providers & Components
import { ThemeProvider } from '@/core/context/ThemeContext.jsx';
import { AuthProvider, DataProvider, DataCacheProvider } from '@/core/context/index.js';
import { Navigation, Breadcrumbs, LegacyRouteHandler, RouteGuard } from '@/core/components/index.js';

// Feature Pages
import FreeFireNamesPage from './pages/FreeFireNamesPage.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import TermsOfServicePage from './pages/TermsOfServicePage.jsx';
import GamerBioGeneratorPage from './pages/GamerBioGeneratorPage.jsx';
import { ClanNameGeneratorPage, DuoNameGeneratorPage } from './pages/TeamNameGeneratorPage.jsx';
import FavoritesPage from './pages/FavoritesPage.jsx';
import LeaderboardsPage from './pages/LeaderboardsPage.jsx';
import NotFoundPage from '@/pages/NotFoundPage.jsx';
import DynamicPage from '@/pages/DynamicPage.jsx';
import TopicHubPage from '@/pages/TopicHubPage.jsx';
import LeagueOfLegendsHubPage from '@/pages/LeagueOfLegendsHubPage.jsx';
import IdentityKitPage from '@/pages/IdentityKitPage.jsx';
import GamingPassportPage from '@/pages/GamingPassportPage.jsx';
import { TOPIC_HUB_ROUTES } from '@/seo/programmatic/topicHubRoutes.js';
import MinimalFavoritesPeek from '@/components/MinimalFavoritesPeek.jsx';

// Lazy Loaded Routes
const LocalizedGeneratorPage = lazy(() => import('./pages/LocalizedGeneratorPage.jsx'));
const StylishTextGeneratorPage = lazy(() => import('./features/stylishText/pages/StylishTextGeneratorPage.jsx'));
const NicknameSymbolsPage = lazy(() => import('./features/nicknameSymbols/pages/NicknameGeneratorPage.jsx'));
const RobloxNamesMainPage = lazy(() => import('@/features/robloxNames').then(m => ({ default: m.RobloxNamesPage })));
const RobloxNamesCoolPage = lazy(() => import('@/features/robloxNames').then(m => ({ default: m.RobloxNamesCoolPage })));
const RobloxNamesFunnyPage = lazy(() => import('@/features/robloxNames').then(m => ({ default: m.RobloxNamesFunnyPage })));
const RobloxNamesAestheticPage = lazy(() => import('@/features/robloxNames').then(m => ({ default: m.RobloxNamesAestheticPage })));
const RobloxNamesTryhardPage = lazy(() => import('@/features/robloxNames').then(m => ({ default: m.RobloxNamesTryhardPage })));

const GamerNamesPage = lazy(() => import('@/features/gamerNames').then(m => ({ default: m.GamerNamesPage })));
const GamerNamesCoolPage = lazy(() => import('@/features/gamerNames').then(m => ({ default: m.GamerNamesCoolPage })));
const GamerNamesFunnyPage = lazy(() => import('@/features/gamerNames').then(m => ({ default: m.GamerNamesFunnyPage })));
const GamerNamesProPage = lazy(() => import('@/features/gamerNames').then(m => ({ default: m.GamerNamesProPage })));
const GamerNamesEdgyPage = lazy(() => import('@/features/gamerNames').then(m => ({ default: m.GamerNamesEdgyPage })));
const AccountPage = lazy(() => import('@/pages/AccountPage.jsx'));
const AuthCallbackPage = lazy(() => import('@/pages/auth/AuthCallbackPage.jsx'));
const SignInPage = lazy(() => import('@/pages/auth/SignInPage.jsx'));
const SignUpPage = lazy(() => import('@/pages/auth/SignUpPage.jsx'));
const PublicGamingPassportPage = lazy(() => import('@/pages/PublicGamingPassportPage.jsx'));

const PageLoader = () => (
  <div className="flex-1 flex items-center justify-center min-h-[50vh]">
    <div className="animate-pulse flex flex-col items-center">
      <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-muted-foreground font-medium">Loading...</p>
    </div>
  </div>
);

function SiteLayout({ children }) {
  const route = localeForPath(useLocation().pathname);
  const translated = route && route.lang !== 'en';
  return <>
    <div className="tn-site flex flex-col min-h-screen bg-background text-foreground">
      {translated ? <LocalHeader route={route} /> : <Navigation />}
      {route && <LanguageLinks route={route} />}
      {!translated && <Breadcrumbs />}
      <main className="flex-grow flex flex-col">{children}</main>
      {translated ? <LocalFooter lang={route.lang} /> : <Footer />}
    </div>
    <Toaster />
    {!translated && <MinimalFavoritesPeek />}
  </>;
}

function App({ router: AppRouter = Router, location }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <DataCacheProvider>
              <AppRouter location={location}>
                <RouteGuard>
                  <LegacyRouteHandler>
                    <FavoritesProvider>
                      <ScrollToTop />
                      <SiteLayout>
                          <Routes>
                            {/* Core Routes */}
                            <Route path="/" element={<HomePage />} />
                            {localizedRoutes.map(route => (
                              <Route key={route.path} path={route.path} element={
                                <Suspense fallback={null}>
                                  {route.key === 'stylish' ? <StylishTextGeneratorPage key={route.lang} lang={route.lang} />
                                    : route.key === 'symbols' ? <NicknameSymbolsPage key={route.lang} lang={route.lang} />
                                    : <LocalizedGeneratorPage key={route.path} route={route} />}
                                </Suspense>
                              } />
                            ))}
                            <Route path="/stylish-text-generator" element={<Suspense fallback={null}><StylishTextGeneratorPage /></Suspense>} />
                            <Route path="/nickname-symbols" element={<Suspense fallback={null}><NicknameSymbolsPage /></Suspense>} />
                            <Route path="/identity-kit" element={<IdentityKitPage />} />
                            <Route path="/gaming-passport" element={<GamingPassportPage />} />
                            <Route path="/sign-in" element={<Suspense fallback={<PageLoader />}><SignInPage /></Suspense>} />
                            <Route path="/sign-up" element={<Suspense fallback={<PageLoader />}><SignUpPage /></Suspense>} />
                            <Route path="/auth/callback" element={<Suspense fallback={<PageLoader />}><AuthCallbackPage /></Suspense>} />
                            <Route path="/account" element={<Suspense fallback={<PageLoader />}><AccountPage /></Suspense>} />
                            <Route path="/id/:slug" element={<Suspense fallback={<PageLoader />}><PublicGamingPassportPage /></Suspense>} />

                            <Route path="/about" element={<AboutPage />} />
                            <Route path="/contact" element={<ContactPage />} />
                            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
                            <Route path="/gamer-bio-generator" element={<GamerBioGeneratorPage />} />
                            <Route path="/duo-name-generator" element={<DuoNameGeneratorPage />} />
                            <Route path="/clan-name-generator" element={<ClanNameGeneratorPage />} />
                            <Route path="/favorites" element={<FavoritesPage />} />
                            {communityEnabled && <Route path="/players" element={<LeaderboardsPage directory />} />}
                            <Route path="/leaderboards" element={communityEnabled ? <LeaderboardsPage /> : <NameHighlightsPage />} />
                            <Route path="/404" element={<NotFoundPage />} />

                            {/* Topic Hubs (semantic intent hubs) */}
                            {TOPIC_HUB_ROUTES.map((r) => (
                              <Route key={r.slug} path={r.path} element={<TopicHubPage hubSlug={r.slug} />} />
                            ))}

                            <Route path="/league-of-legends" element={<LeagueOfLegendsHubPage />} />
                            <Route path="/free-fire-tryhard-names" element={<FreeFireNamesPage />} />
                            
                            {/* Lazy Loaded Roblox Routes */}
                            <Route path="/roblox-names" element={<Suspense fallback={<PageLoader />}><RobloxNamesMainPage /></Suspense>} />
                            <Route path="/roblox-names/cool" element={<Suspense fallback={<PageLoader />}><RobloxNamesCoolPage /></Suspense>} />
                            <Route path="/roblox-names/funny" element={<Suspense fallback={<PageLoader />}><RobloxNamesFunnyPage /></Suspense>} />
                            <Route path="/roblox-names/aesthetic" element={<Suspense fallback={<PageLoader />}><RobloxNamesAestheticPage /></Suspense>} />
                            <Route path="/roblox-names/tryhard" element={<Suspense fallback={<PageLoader />}><RobloxNamesTryhardPage /></Suspense>} />

                            {/* Lazy Loaded Gamer Routes */}
                            <Route path="/gamer-names" element={<Suspense fallback={<PageLoader />}><GamerNamesPage /></Suspense>} />
                            <Route path="/gamer-names/cool" element={<Suspense fallback={<PageLoader />}><GamerNamesCoolPage /></Suspense>} />
                            <Route path="/gamer-names/funny" element={<Suspense fallback={<PageLoader />}><GamerNamesFunnyPage /></Suspense>} />
                            <Route path="/gamer-names/pro" element={<Suspense fallback={<PageLoader />}><GamerNamesProPage /></Suspense>} />
                            <Route path="/gamer-names/edgy" element={<Suspense fallback={<PageLoader />}><GamerNamesEdgyPage /></Suspense>} />

                            {/* Dynamic Route for Cluster Pages (multi-segment: /category/keyword) */}
                            <Route path="/:category/:keyword" element={<DynamicPage />} />

                            {/* Catch-all 404 Route */}
                            <Route path="*" element={<NotFoundPage />} />
                          </Routes>
                      </SiteLayout>
                    </FavoritesProvider>
                  </LegacyRouteHandler>
                </RouteGuard>
              </AppRouter>
            </DataCacheProvider>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
