import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, RefreshCw } from 'lucide-react';
import { NamesGrid, GenerateButton, CopyButton, CopyAllButton } from '@/core/components/index.js';
import FavoriteStarButton from '@/components/FavoriteStarButton.jsx';

export const NameGeneratorWidget = ({
  type, category, onGenerate, generatedNames = [], isGenerating, error, title,
  defaultCount = 12, buttonLabel, onNamesGenerated, getStyle,
}) => {
  const validGenerated = (generatedNames || []).filter(n => n && String(n).trim() !== '');
  const [featured, ...others] = validGenerated;
  const handleGenerate = async () => {
    if (!onGenerate) return;
    const names = await onGenerate(defaultCount);
    if (onNamesGenerated && names) onNamesGenerated(names);
  };

  return (
    <section id="generator-section" className="tn-lane-generator">
      <div className="th-feature-generator-widget">
        <div className="tn-lane-hero">
          <h2>{title || 'Generated name'}</h2>
          {featured && <FavoriteStarButton name={featured} category={getStyle?.(featured)?.label || category} source="feature_name_card"
            pageSlug={'/' + type + '-names' + (category === 'all' ? '' : '/' + category)} />}
          <div role="status" className="tn-lane-output">
            {featured
              ? <strong style={{ '--letters': featured.length }}>{featured}</strong>
              : isGenerating ? 'Generating…' : error || 'Generate names to get started.'}
          </div>
          {featured && <CopyButton key={featured} variant="card" text={featured} label="Copy" />}
        </div>
        <div className="tn-lane-controls">
          <GenerateButton onClick={handleGenerate} isGenerating={isGenerating}
            label={buttonLabel || (isGenerating ? 'Generating…' : 'Generate again')}
            icon={<RefreshCw aria-hidden="true" size={20} />} />
          {featured && <CopyAllButton key={featured} texts={validGenerated} />}
          {featured && <span>{validGenerated.length} names</span>}
        </div>
      </div>
      <NamesGrid names={others} gridId="names" getStyle={getStyle} copyAll={false}>
        <Link className="tn-lane-saved" to="/favorites"><Bookmark aria-hidden="true" />Saved picks<ArrowRight aria-hidden="true" /></Link>
      </NamesGrid>
    </section>
  );
};
