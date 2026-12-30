import React, { useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { faqPageSchema } from '@/seo/schema.js';
import ToolPreview from '../../ToolPreview.jsx';
import SeoHead from '@/seo/SeoHead.jsx';
import { Check, AlertCircle, History, Trash2 } from 'lucide-react';
import AdPlaceholderZone from '@/components/AdPlaceholderZone.jsx';
import { useTheme } from '@/core/context/ThemeContext.jsx';
import { SymbolExplorer } from '../components/SymbolExplorer.jsx';
import { CuratedSymbolRails } from '../components/CuratedSymbolRails.jsx';
import { PreviewTagStrip } from '../components/PreviewTagStrip.jsx';
import { useNicknameSymbols } from '../hooks/useNicknameSymbols.js';
import { copyTextToClipboard } from '@/utils/clipboard.js';

const quickSymbols = [
  ['★', 'star'], ['♔', 'crown'], ['♡', 'heart'], ['✦', 'sparkle'],
  ['【】', 'bracket pair'], ['「」', 'corner brackets'],
];

const symbolFaqs = [
  { question: 'What symbols look good with a short gaming name?', answer: 'Compare ZIP★, ✦ZIP✦ and 【ZIP】. One star keeps the start of the name clear. A matching pair makes the name stand apart in a bio. Plain ZIP is easiest to search.' },
  { question: 'Can I use these symbols in every username?', answer: 'No. A game may accept a star in a profile but reject it in a username. Check the exact field before saving and keep a version with letters only.' },
  { question: 'Why does a symbol look different on another device?', answer: 'Fonts and emoji rendering vary. A filled star might look heavier or appear as an empty box. Compare the result on a second screen, or try a plain dash instead.' },
];

const NicknameGeneratorPage = () => {
  const name = useLocation().state?.styleName;
  const initialTag = typeof name === 'string' && /^[a-z0-9]{1,32}$/i.test(name) ? name : undefined;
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
  } = useNicknameSymbols(initialTag);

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
        showToast('Copy failed', 'error');
        return;
      }
      setCopiedId(id);
      await recordCopy(text);
      showToast('Copied to clipboard!');
      setTimeout(() => setCopiedId(null), 1200);
    },
    [recordCopy, showToast]
  );

  const borderCard = isDarkMode ? 'border-dark-700' : 'border-slate-200';
  const textMuted = isDarkMode ? 'text-dark-400' : 'text-slate-500';
  const bgCard = isDarkMode ? 'bg-dark-900' : 'bg-white';

  return (
    <>
      <SeoHead
        title="Nickname Symbols for Gaming - Copy &amp; Paste Stars and Crowns"
        description="Copy stars, crowns, hearts and bracket pairs for your gaming name. Preview a nickname like ★ Shadow ★ or 【 Shadow 】 and copy the full name with its symbols."
        jsonLd={[faqPageSchema(symbolFaqs)]}
        path="/nickname-symbols"
      />

      <div className="tn-tools flex-grow min-h-screen">
        <section className="tn-intro">
          <h1>Nickname symbols</h1>
          <p>Copy a symbol or frame your gaming name.</p>
          <div role="group" aria-label="Quick copy symbols and pairs" className="mx-auto mt-4 grid max-w-[196px] grid-cols-3 gap-2 min-[420px]:max-w-[400px] min-[420px]:grid-cols-6">
            {quickSymbols.map(([symbol, label]) => {
              const id = 'quick-' + symbol;
              return (
                <button key={id} type="button" title={`Copy ${label}`} aria-label={`Copy ${label}: ${symbol}`}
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
            <ToolPreview symbols primary={previewTag} copiedId={copiedId} onCopy={handleCopy}
              choices={combos.map(item=>({id:item.id,name:item.name,text:item.copyText}))}>
              <PreviewTagStrip
                previewTag={previewTag}
                onPreviewChange={setPreviewTag}
                isDarkMode={isDarkMode}
              />
            </ToolPreview>

            <CuratedSymbolRails
              combos={combos}
              onCopy={handleCopy}
              copiedId={copiedId}
              isDarkMode={isDarkMode}
            />

            <SymbolExplorer
              glyphs={glyphs}
              combos={combos}
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              copiedId={copiedId}
              onCopy={handleCopy}
              isDarkMode={isDarkMode}
            />

            <section className="space-y-4">
              <h2 className="text-xl font-bold">Symbols for short gaming names</h2>
              <nav aria-label="Short names and symbols" className="flex flex-wrap gap-x-5 font-semibold underline">
                <Link className="py-3" to="/general/3-letter">3 letter names</Link>
                <Link className="py-3" to="/general/4-letter">4 letter names</Link>
                <Link className="py-3" to="/fortnite/symbols">Fortnite symbols</Link>
              </nav>
              {symbolFaqs.map(({ question, answer }) => (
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
                  Recent copies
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
                      >
                        {item.nickname}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNickname(item.id)}
                        className="p-2 rounded-md text-slate-400 hover:text-red-500 shrink-0"
                        aria-label="Remove from history"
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
          className={`fixed bottom-24 right-4 z-50 transition-all duration-300 transform ${
            toast.visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'
          }`}
        >
          <div
            className={`px-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 font-medium ${
              toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-600 text-white'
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
