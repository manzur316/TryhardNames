import React, { useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { localizedPath } from '@/seo/locales.js';
import { copyAction, symbolLocale } from '../data/symbolLocales.js';
import { faqPageSchema } from '@/seo/schema.js';
import ToolPreview from '../../ToolPreview.jsx';
import { toolNameFromState } from '../../toolName.js';
import SeoHead from '@/seo/SeoHead.jsx';
import { Check, AlertCircle, History, Trash2 } from 'lucide-react';
import AdPlaceholderZone from '@/components/AdPlaceholderZone.jsx';
import { useTheme } from '@/core/context/ThemeContext.jsx';
import { SymbolExplorer } from '../components/SymbolExplorer.jsx';
import { CuratedSymbolRails } from '../components/CuratedSymbolRails.jsx';
import { PreviewTagStrip } from '../components/PreviewTagStrip.jsx';
import { useNicknameSymbols } from '../hooks/useNicknameSymbols.js';
import { copyTextToClipboard } from '@/utils/clipboard.js';

const games = {
  roblox: 'Roblox', 'roblox-rivals': 'Roblox Rivals', fortnite: 'Fortnite', valorant: 'Valorant', 'free-fire': 'Free Fire',
};

const NicknameGeneratorPage = ({ lang = 'en' }) => {
  const copy = symbolLocale(lang);
  const { toolName, faqs } = copy;
  const faqSchema = faqPageSchema(faqs);
  const isEnglish = lang === 'en';
  const name = useLocation().state?.styleName;
  const initialTag = toolNameFromState(name);
  const { isDarkMode } = useTheme();
  const {
    previewTag,
    setPreviewTag,
    activeCategory,
    setActiveCategory,
    glyphs,
    combos,
    savedNicknames,
    deleteNickname,
    recordCopy
  } = useNicknameSymbols(initialTag, lang);

  const [copiedId, setCopiedId] = useState(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 2600);
  }, []);

  const handleCopy = useCallback(
    async (text, id) => {
      const res = await copyTextToClipboard(text, { preventRepeatMs: 450, vibrateMs: 12 });
      if (!res.ok) {
        showToast(copy.error, 'error');
        return;
      }
      setCopiedId(id);
      await recordCopy(text);
      showToast(copy.success);
      setTimeout(() => setCopiedId(null), 1200);
    },
    [copy, recordCopy, showToast]
  );

  const borderCard = isDarkMode ? 'border-dark-700' : 'border-slate-200';
  const textMuted = isDarkMode ? 'text-dark-400' : 'text-slate-500';
  const bgCard = isDarkMode ? 'bg-dark-900' : 'bg-white';

  return (
    <>
      <SeoHead
        lang={lang}
        toolName={toolName}
        title={copy.title}
        description={copy.description}
        jsonLd={[isEnglish ? faqSchema : { ...faqSchema, inLanguage: lang }]}
        path={localizedPath(lang, 'symbols')}
      />

      <div className="tn-tools flex-grow min-h-screen">
        <section className="tn-intro">
          <h1>{toolName}</h1>
          <p>{copy.intro}</p>
          <div role="group" aria-label={copy.quickGroup} className="mx-auto mt-4 grid max-w-[196px] grid-cols-3 gap-2 min-[420px]:max-w-[400px] min-[420px]:grid-cols-6">
            {Object.entries(copy.quick).map(([symbol, label]) => {
              const id = 'quick-' + symbol;
              const action = copyAction(copy, label);
              return (
                <button key={id} type="button" title={action} aria-label={`${action}: ${symbol}`}
                  className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-lg border text-2xl"
                  onClick={() => handleCopy(symbol, id)}>
                  {copiedId === id ? <Check size={20} aria-hidden="true" /> : symbol}
                </button>
              );
            })}
          </div>
        </section>

        <AdPlaceholderZone position="top" />

        <section className="tn-tools-body">
          <div className="tn-stack space-y-10">
            <ToolPreview lang={lang} symbols primary={previewTag} copiedId={copiedId} onCopy={handleCopy}
              choices={combos.map(item=>({id:item.id,name:item.name,text:item.copyText}))}>
              <PreviewTagStrip
                lang={lang}
                previewTag={previewTag}
                onPreviewChange={setPreviewTag}
                isDarkMode={isDarkMode}
              />
            </ToolPreview>

            <CuratedSymbolRails
              lang={lang}
              combos={combos}
              onCopy={handleCopy}
              copiedId={copiedId}
              isDarkMode={isDarkMode}
            />

            <SymbolExplorer
              lang={lang}
              glyphs={glyphs}
              combos={combos}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              copiedId={copiedId}
              onCopy={handleCopy}
              isDarkMode={isDarkMode}
            />

            <section className="space-y-4">
              <h2 className="text-xl font-bold">{copy.faqHeading}</h2>
              <nav aria-label={copy.nav} className="flex flex-wrap gap-x-5 font-semibold underline">
                {!isEnglish ? (
                  <>
                    <Link className="py-3" to={localizedPath(lang, 'home')}>{copy.home}</Link>
                    {Object.entries(games).map(([key, game]) => (
                      <Link key={key} className="py-3" to={localizedPath(lang, key)}>{copy.game(game)}</Link>
                    ))}
                    <Link className="py-3" to={localizedPath(lang, 'stylish')}>{copy.stylish}</Link>
                  </>
                ) : (
                  <>
                    <Link className="py-3" to="/general/3-letter">3 letter names</Link>
                    <Link className="py-3" to="/general/4-letter">4 letter names</Link>
                    <Link className="py-3" to="/fortnite/symbols">Fortnite symbols</Link>
                  </>
                )}
              </nav>
              {faqs.map(({ question, answer }) => (
                <details key={question}>
                  <summary className="cursor-pointer font-semibold py-3">{question}</summary>
                  <p className="leading-relaxed">{answer}</p>
                </details>
              ))}
            </section>
            {savedNicknames.length > 0 && (
              <div className={`${bgCard} border ${borderCard} rounded-xl p-4`}>
                <h3 className={`text-sm font-semibold uppercase tracking-wide mb-3 flex items-center gap-2 ${textMuted}`}>
                  <History className="w-4 h-4 text-accent-pink shrink-0" aria-hidden />
                  {copy.history}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {savedNicknames.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center gap-1 pl-2 pr-1 py-1 rounded-lg border min-h-[40px] ${
                        isDarkMode ? 'bg-dark-800 border-dark-700' : 'bg-slate-100 border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleCopy(item.nickname, `hist-${item.id}`)}
                        className="text-sm truncate max-w-[min(280px,70vw)] text-left hover:text-accent-purple"
                        title={item.nickname}
                        aria-label={isEnglish ? undefined : `${copy.again}: ${item.nickname}`}
                      >
                        {item.nickname}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNickname(item.id)}
                        className="p-2 rounded-md text-slate-400 hover:text-red-500 shrink-0"
                        aria-label={isEnglish ? copy.remove : `${copy.remove}: ${item.nickname}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <AdPlaceholderZone position="bottom" />

        <div
          aria-live="polite"
          aria-atomic="true"
          className={toast.visible && toast.type === 'error' ? 'tn-tool-notice' : 'sr-only'}
        >
          <div
            className={`px-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 font-medium ${
              toast.type === 'error' ? 'bg-red-800 text-white' : 'bg-green-800 text-white'
            }`}
          >
            {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <Check className="w-5 h-5" />}
            {toast.message}
          </div>
        </div>
      </div>
    </>
  );
};

export default NicknameGeneratorPage;
