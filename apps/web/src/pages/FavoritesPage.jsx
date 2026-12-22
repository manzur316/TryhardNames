import React, { useState, useMemo, useContext } from 'react';
import { FavoritesContext } from '@/contexts/FavoritesContext.jsx';
import './player-library.css';
import SeoHead from '@/seo/SeoHead.jsx';
import { Download, Upload, Trash2, Share2, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { useFavorites, useClearFavorites, useExportFavorites, useImportFavorites } from '@/hooks/useFavorites.js';
import FavoritesGrid from '@/components/FavoritesGrid.jsx';
import FavoritesStats from '@/components/FavoritesStats.jsx';
import FavoritesFilters from '@/components/FavoritesFilters.jsx';
import { useToast } from '@/hooks/use-toast.js';
import { copyTextToClipboard } from '@/utils/clipboard.js';

const FavoritesPage = () => {
  const favorites = useFavorites();
  const { isLoading, storageMode, syncError } = useContext(FavoritesContext);
  const account = storageMode === 'account' || storageMode === 'legacy-pocketbase';
  const clearFavorites = useClearFavorites();
  const exportFavorites = useExportFavorites();
  const importFavorites = useImportFavorites();
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const categories = useMemo(() => {
    const cats = new Set(favorites.map(f => f.category).filter(Boolean));
    return Array.from(cats).sort();
  }, [favorites]);
  const activeCategory = categories.includes(categoryFilter) ? categoryFilter : 'All';

  const filteredAndSortedFavorites = useMemo(() => {
    let result = [...favorites];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(f => f.name.toLowerCase().includes(q));
    }

    if (activeCategory !== 'All') {
      result = result.filter(f => f.category === activeCategory);
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.addedDate) - new Date(b.addedDate);
        case 'nameAsc':
          return a.name.localeCompare(b.name);
        case 'nameDesc':
          return b.name.localeCompare(a.name);
        case 'newest':
        default:
          return new Date(b.addedDate) - new Date(a.addedDate);
      }
    });

    return result;
  }, [favorites, searchQuery, activeCategory, sortBy]);

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear all your favorites? This cannot be undone.')) {
      if (!await clearFavorites()) return;
      setSearchQuery('');
      setCategoryFilter('All');
      toast({ title: "Saved picks cleared from this list" });
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const result = await importFavorites(event.target.result);
          if (result.success) {
            toast({ title: "Imported", description: `Successfully imported ${result.count} favorites.`, className: "bg-card border-green-500 text-foreground" });
          } else {
            toast({ title: "Error", description: "Failed to import favorites. Invalid file format.", variant: "destructive" });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleShareAll = () => {
    const names = favorites.map(f => f.name).join('\n');
    copyTextToClipboard(names, { preventRepeatMs: 650, vibrateMs: 12 }).then((res) => {
      if (!res.ok) {
        toast({ title: "Copy failed", description: "Clipboard blocked by your browser. Try again or use a different browser.", variant: "destructive" });
        return;
      }
      toast({ title: "Copied All", description: "All favorite names copied to clipboard!", className: "bg-card border-primary text-foreground" });
    });
  };

  return (
    <>
      <SeoHead title="My Favorite Names | TryhardNames"
        description="View and manage your private collection of favorite gaming names."
        path="/favorites" noIndex skipCanonical />

      <div className="tn-library tn-favorites">
        <div>
          <header>
            <div>
              <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3">
                <Heart className="w-8 h-8 text-red-500 fill-red-500" />
                My Favorites
              </h1>
              <p>{isLoading ? 'Loading saved picks…' : syncError ? 'Check the storage notice below.' : account ? 'Names saved to your account.' : 'Names saved on this device.'}</p>
            </div>

            <div className="tn-fav-tools">
              <Button disabled={isLoading || !favorites.length} variant="outline" onClick={handleShareAll}>
                <Share2 className="w-4 h-4 mr-2" /> Copy All
              </Button>
              <Button disabled={isLoading || !favorites.length} variant="outline" onClick={exportFavorites}>
                <Download className="w-4 h-4 mr-2" /> Export
              </Button>
              <Button disabled={isLoading} variant="outline" onClick={handleImport}>
                <Upload className="w-4 h-4 mr-2" /> Import
              </Button>
              {!isLoading && favorites.length > 0 && (
                <Button variant="outline" onClick={handleClearAll} className="border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white">
                  <Trash2 className="w-4 h-4 mr-2" /> Clear All
                </Button>
              )}
            </div>
          </header>
          {syncError && <p role="status" className="mb-6">{syncError}</p>}
          {!isLoading && <>
            <FavoritesStats favorites={favorites} account={account} />
            {favorites.length > 0 && <FavoritesFilters
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              categoryFilter={activeCategory}
              setCategoryFilter={setCategoryFilter}
              sortBy={sortBy}
              setSortBy={setSortBy}
              categories={categories}
              resultCount={filteredAndSortedFavorites.length}
            />}
            <FavoritesGrid favorites={filteredAndSortedFavorites} hasFavorites={favorites.length > 0} account={account} />
          </>}

        </div>
      </div>
    </>
  );
};

export default FavoritesPage;
