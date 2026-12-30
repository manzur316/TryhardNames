import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import ToolPreview from '../../ToolPreview.jsx';
import { toolNameFromState } from '../../toolName.js';
import SeoHead from '@/seo/SeoHead.jsx';
import { faqPageSchema } from '@/seo/schema.js';
import { Link, useLocation } from 'react-router-dom';
import { 
  Copy, Check, AlertCircle, 
  Search, Download, Share2, 
  X, Trash2, ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import AdPlaceholderZone from '@/components/AdPlaceholderZone.jsx';
import { useTheme } from '@/core/context/ThemeContext.jsx';
import { TextInput } from '../components/TextInput.jsx';
import { StyleGrid } from '../components/StyleGrid.jsx';
import { CuratedStyleRails } from '../components/CuratedStyleRails.jsx';
import { useStylishText } from '../hooks/useStylishText.js';
import { copyTextToClipboard } from '@/utils/clipboard.js';
import { textStyles, exportAsText } from '../utils/textStyleConverter.js';
import { stylishCopy, styleFilter } from '../data/stylishLocales.js';
import { localizedPath } from '@/seo/locales.js';

const CATEGORIES = ['All', 'Competitive', 'Unicode', 'Decorative', 'Bio', 'Symbols', 'Identity'];
const PRESETS = ['Tryhard', 'PearlCut', 'TapDebt', 'BakerLily', 'LootTax'];
const NAME_EXAMPLES = [
  { tag: 'TapDebt', style: 'comp_hardSans' },
  { tag: 'PearlCut', style: 'mathFraktur' },
  { tag: 'LootTax', style: 'comp_dotRun' },
];
const GAMES = { roblox: 'Roblox', 'roblox-rivals': 'Roblox Rivals', fortnite: 'Fortnite', valorant: 'Valorant', 'free-fire': 'Free Fire' };
const MAX_INPUT_LENGTH = 500;

const StylishTextGeneratorPage = ({ lang = 'en' }) => {
  const copy = stylishCopy(lang);
  const { faqs, toolName } = copy;
  const localized = lang !== 'en';
  const { isDarkMode } = useTheme();
  const name = useLocation().state?.styleName;
  const initialText = toolNameFromState(name) ?? '';
  const { 
    inputText, 
    setInputText, 
    selectedStyle, 
    setSelectedStyle, 
    savedTexts, 
    styles,
    saveText, 
    deleteText,
    generateStylishText
  } = useStylishText(initialText);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
  }, []);

  const handleInputChange = useCallback((val) => {
    if (val.length <= MAX_INPUT_LENGTH) {
      setInputText(val);
    } else {
      showToast(copy.limit(MAX_INPUT_LENGTH), 'error');
    }
  }, [setInputText, showToast, copy]);

  const transformCacheRef = useRef(new Map());

  const categorySource = styles;

  const handleCopy = useCallback((text, id) => {
    copyTextToClipboard(text, { preventRepeatMs: 450, vibrateMs: 12 }).then((res) => {
      if (!res.ok) {
        showToast(copy.copyFailed, 'error');
        return;
      }
      setCopiedId(id);
      saveText(text, 'copied');
      showToast(copy.copied);
      setTimeout(() => setCopiedId(null), 1200);
    });
  }, [saveText, showToast, copy]);

  const searchFilteredStyles = useMemo(() => {
    if (!styles?.length) return [];

    const textToTransform = inputText || 'Tryhard';
    const matches = styleFilter(searchQuery, copy);
    const cache = transformCacheRef.current;
    const cacheKeyPrefix = `${textToTransform}\u0001`;

    return styles
      .filter(style => (selectedStyle === 'All' || style.category === selectedStyle) && matches(style))
      .map((style) => {
        const localStyle = textStyles[style.id] || textStyles[style.name?.toLowerCase()] || Object.values(textStyles)[0];
        const ck = cacheKeyPrefix + style.id;
        let computed = cache.get(ck);
        if (!computed) {
          computed = generateStylishText(textToTransform, localStyle.transform);
          cache.set(ck, computed);
          if (cache.size > 1200) cache.clear();
        }
        const name = copy.names[style.id] ?? style.name;
        return { ...style, ...computed, name };
      });
  }, [styles, inputText, selectedStyle, searchQuery, generateStylishText, copy]);

  const availableCategories = useMemo(() => {
    const fromData = new Set(categorySource.map((s) => s.category).filter(Boolean));
    if (fromData.size === 0) return ['All'];
    const list = CATEGORIES.filter((c) => c === 'All' || fromData.has(c));
    return list.length ? list : ['All'];
  }, [categorySource]);

  useEffect(() => {
    if (availableCategories.length && !availableCategories.includes(selectedStyle)) {
      setSelectedStyle('All');
    }
  }, [availableCategories, selectedStyle, setSelectedStyle]);

  const applyPreset = (preset) => {
    setInputText(preset);
    saveText(preset, 'preset');
  };

  const stats = useMemo(() => {
    return searchFilteredStyles.reduce((acc, curr) => {
      acc.total++;
      if (curr.success && !curr.hasWarning) acc.success++;
      if (curr.hasWarning) acc.warnings++;
      if (!curr.success) acc.errors++;
      return acc;
    }, { total: 0, success: 0, warnings: 0, errors: 0 });
  }, [searchFilteredStyles]);

  const copyAllStyles = () => {
    const allText = searchFilteredStyles.filter(s => s.success).map(s => s.text).join('\n');
    copyTextToClipboard(allText, { preventRepeatMs: 650, vibrateMs: 12 }).then((res) => {
      if (!res.ok) {
        showToast(copy.copyFailed, 'error');
        return;
      }
      showToast(copy.copiedAll);
    });
  };

  const handleDownloadFile = () => {
    const allText = exportAsText(searchFilteredStyles);
    const blob = new Blob([allText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = copy.file;
    a.click();
    URL.revokeObjectURL(url);
    showToast(copy.downloaded);
  };

  const shareOnSocial = () => {
    const fallback = copy.shareText;
    const textToShare = searchFilteredStyles.length > 0 ? searchFilteredStyles[0].text : fallback;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(textToShare)}&url=${encodeURIComponent(window.location.href)}`;
    window.open(url, '_blank');
  };

  const faqJsonLd = faqPageSchema(faqs.map((f) => ({ question: f.q, answer: f.a })));

  return (
    <>
      <SeoHead
        lang={lang}
        toolName={toolName}
        title={copy.title}
        description={copy.description}
        path={localizedPath(lang, 'stylish')}
        jsonLd={[localized ? { ...faqJsonLd, inLanguage: lang } : faqJsonLd]}
      />

      <div className="tn-tools flex-grow min-h-screen">
        <section className="tn-intro">
          <h1>{toolName}</h1>
          <p>{copy.intro}</p>
        </section>

        <AdPlaceholderZone position="top" />

        <section className="tn-tools-body">
          <div className="tn-stack space-y-6">
            
            <div className="tn-style-panel">
              <ToolPreview lang={lang} primary={inputText} onCopy={handleCopy} copiedId={copiedId}
                choices={searchFilteredStyles.filter(style=>style.success && style.text)}>
                <TextInput
                  lang={lang}
                  value={inputText}
                  onChange={handleInputChange}
                  onClear={() => setInputText('')}
                  maxLength={MAX_INPUT_LENGTH}
                  isDarkMode={isDarkMode}
                />
              </ToolPreview>
              <div className="tn-presets">
                <div role="group" aria-label={copy.examples}>
                  <p className="font-semibold uppercase">{copy.examples}</p>
                  <div className="flex flex-wrap gap-2">
                    {NAME_EXAMPLES.map(({ tag, style }) => {
                      const { name, transform } = textStyles[style];
                      const label = copy.copyExample(tag, copy.names[style] ?? name);
                      const text = transform(tag);
                      const id = 'example-' + style;
                      const Icon = copiedId === id ? Check : Copy;
                      return (
                        <button key={id} type="button" className="inline-flex items-center gap-2 rounded-lg px-3"
                          aria-label={label} title={label}
                          onClick={() => handleCopy(text, id)}>
                          {text}<Icon size={16} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="tn-presets space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-dark-500 mb-2">
                    {copy.plain}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className="px-3 py-1.5 text-sm rounded-lg bg-slate-100 dark:bg-dark-800 text-slate-700 dark:text-dark-200 hover:bg-slate-200 dark:hover:bg-dark-700 border border-transparent hover:border-slate-300 dark:hover:border-dark-600 transition-colors min-h-[40px]"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {savedTexts.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-dark-500 mb-2">
                      {copy.recent}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {savedTexts.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-0.5 pl-2 pr-1 py-1 rounded-lg bg-slate-100 dark:bg-dark-800 border border-slate-200/80 dark:border-dark-700 max-w-full min-h-[40px]"
                        >
                          <button
                            type="button"
                            onClick={() => setInputText(item.text)}
                            className="text-sm truncate max-w-[min(200px,55vw)] text-left text-slate-800 dark:text-dark-100 hover:text-accent-cyan"
                            title={item.text}
                          >
                            {item.text}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteText(item.id)}
                            className="p-2 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-500/10 shrink-0"
                            aria-label={copy.remove}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="tn-actions flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    onClick={copyAllStyles}
                    disabled={searchFilteredStyles.filter((s) => s.success).length === 0}
                    variant="outline"
                    className="border-slate-200 dark:border-dark-700 min-h-[44px] font-medium"
                    aria-label={copy.copyAllLabel}
                  >
                    <Copy className="w-4 h-4 mr-2" /> {copy.copyAll}
                  </Button>
                  <details className="relative group min-h-[44px] flex items-center">
                    <summary className="list-none cursor-pointer flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-dark-700 text-sm font-medium text-slate-600 dark:text-dark-300 hover:bg-slate-50 dark:hover:bg-dark-800 min-h-[44px] [&::-webkit-details-marker]:hidden">
                      {copy.more}
                      <ChevronDown className="w-4 h-4 opacity-70" aria-hidden />
                    </summary>
                    <div className="absolute left-0 top-full z-20 mt-1 min-w-[200px] rounded-lg border border-slate-200 dark:border-dark-700 bg-white dark:bg-dark-900 py-1 shadow-lg">
                      <button
                        type="button"
                        onClick={handleDownloadFile}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-dark-800"
                      >
                        <Download className="w-4 h-4 shrink-0" aria-hidden />
                        {copy.download}
                      </button>
                      <button
                        type="button"
                        onClick={shareOnSocial}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-slate-100 dark:hover:bg-dark-800"
                      >
                        <Share2 className="w-4 h-4 shrink-0" aria-hidden />
                        {copy.share}
                      </button>
                    </div>
                  </details>
                </div>
              </div>
            </div>

            <CuratedStyleRails
              lang={lang}
              inputText={inputText}
              generateStylishText={generateStylishText}
              onCopy={handleCopy}
              copiedId={copiedId}
              isDarkMode={isDarkMode}
            />

            <div className="space-y-3" id="tool-library">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-dark-400 pointer-events-none" />
                  <input 
                    type="text" 
                    placeholder={copy.filterHint}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label={copy.filter}
                    className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-slate-100 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 text-sm focus:ring-2 focus:ring-accent-cyan/40 focus:border-accent-cyan outline-none transition-all"
                  />
                  {searchQuery && (
                    <button type="button" onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-slate-200/80 dark:hover:bg-dark-700" aria-label={copy.clearFilter}>
                      <X className="w-4 h-4 text-slate-500 dark:text-dark-400" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 dark:text-dark-400">
                  <span className="tabular-nums" title={copy.matches}>
                    {stats.total} {copy.countLabel(stats.total)}
                  </span>
                </div>
              </div>

              {availableCategories.length > 1 && (
                <div className="flex flex-wrap gap-2" role={localized ? 'group' : undefined}
                  aria-label={copy.categoryFilter}>
                  {availableCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedStyle(cat)}
                      aria-pressed={selectedStyle === cat}
                      className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors active:scale-[0.98] ${
                        selectedStyle === cat 
                          ? 'bg-accent-cyan text-dark-950 ring-1 ring-accent-cyan/40' 
                          : 'bg-white dark:bg-dark-900 text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-800 border border-slate-200 dark:border-dark-700'
                      }`}
                    >
                      {copy.categories[cat] ?? cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              {styles.length > 0 ? (
                <StyleGrid
                  lang={lang}
                  styles={searchFilteredStyles} 
                  copiedId={copiedId} 
                  onCopy={handleCopy} 
                  isDarkMode={isDarkMode} 
                />
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-dark-700 py-14 px-4 text-center text-slate-500 dark:text-dark-400 text-sm">
                  {copy.unavailable}
                </div>
              )}
            </div>

            <section className="mt-16 max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold mb-4">
                {copy.guideTitle}
              </h2>
              <p className="mb-4 leading-relaxed">{copy.guide}</p>
              <nav aria-label={copy.gameIdeas} className="flex flex-wrap gap-x-5 gap-y-3 font-semibold underline">
                {localized ? Object.entries(GAMES).map(([key, game]) => (
                  <Link key={key} to={localizedPath(lang, key)}>{copy.gameLink(game)}</Link>
                )) : (
                  <>
                    <Link to="/minecraft/pvp">Minecraft PvP names</Link>
                    <Link to="/roblox/rp">Roblox RP names</Link>
                    <Link to="/valorant/sweaty">Sweaty Valorant names</Link>
                    <Link to="/cod/funny">Funny COD names</Link>
                  </>
                )}
              </nav>
              <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-dark-50 mt-12">
                {copy.faqTitle}
              </h2>
              <div className="space-y-4 mb-12">
                {faqs.map((faq, i) => (
                  <div key={i} className="p-4 rounded-lg border border-slate-200 dark:border-dark-700 bg-slate-50/80 dark:bg-dark-900/50">
                    <h3 className="font-semibold text-slate-900 dark:text-dark-50 mb-2">{faq.q}</h3>
                    <p className="text-slate-700 dark:text-dark-300 leading-relaxed text-[15px]">{faq.a}</p>
                  </div>
                ))}
              </div>
              
              {/* CTA Section */}
              <div className="mt-12 pt-8 border-t border-slate-200 dark:border-dark-800">
                <h2 className="text-2xl font-bold mb-6 text-slate-900 dark:text-dark-50">
                  {copy.tools}
                </h2>
                <div className="flex flex-wrap gap-3">
                  <Link to={localized ? localizedPath(lang, 'symbols') : '/roblox-names'} className="px-5 py-2.5 rounded-lg font-medium border border-slate-300 dark:border-dark-600 text-slate-800 dark:text-dark-100 hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors">
                    {copy.symbolsLink}
                  </Link>
                  <Link to={localized ? localizedPath(lang, 'home') : '/gamer-names'} className="px-5 py-2.5 rounded-lg font-medium border border-slate-300 dark:border-dark-600 text-slate-800 dark:text-dark-100 hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors">
                    {copy.homeLink}
                  </Link>
                </div>
              </div>
            </section>

          </div>
        </section>

        <AdPlaceholderZone position="bottom" />

        <div 
          aria-live="polite" 
          aria-atomic="true"
          className={toast.visible && toast.message !== copy.copied ? 'tn-tool-notice' : 'sr-only'}
        >
          <div className={`px-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 font-medium ${
            toast.type === 'error' ? 'bg-red-800 text-white' : 'bg-green-800 text-white'
          }`}>
            {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <Check className="w-5 h-5" />}
            {toast.message}
          </div>
        </div>

      </div>
    </>
  );
};

export default StylishTextGeneratorPage;
