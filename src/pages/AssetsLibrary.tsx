import React, { useEffect, useState } from 'react';
import { Filter, ArrowRight, Loader2, Image as ImageIcon, AlertCircle, Palette, Type as TypeIcon, Fingerprint, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AssetData } from '../services/firebaseService';
import { getLocalAssets, getLocalBrands, LocalBrand } from '../services/localAssetService';

export function AssetsLibrary() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<(AssetData & { brandId?: string })[]>([]);
  const [brands, setBrands] = useState<LocalBrand[]>([]);
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssetsAndBrands = async () => {
      if (user) {
        try {
          setError(null);
          const [fetchedAssets, fetchedBrands] = await Promise.all([
            getLocalAssets(user.uid),
            getLocalBrands(user.uid)
          ]);
          setAssets(fetchedAssets);
          setBrands(fetchedBrands);
        } catch (err: any) {
          console.error("Error fetching assets:", err);
          setError(err.message || "Failed to load assets");
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    fetchAssetsAndBrands();
  }, [user]);

  const displayedBrands = selectedBrandId 
    ? brands.filter(b => b.id === selectedBrandId) 
    : brands;

  return (
    <div className="space-y-16">
      {/* Hero Header Section */}
      <section className="space-y-4 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="font-headline text-5xl font-bold tracking-tighter text-on-surface mb-4">Assets Library</h2>
          <p className="text-on-surface-variant max-w-2xl text-lg leading-relaxed">
            Your brand profiles and generated assets.
          </p>
        </div>
        
        {brands.length > 0 && (
          <div className="flex items-center gap-4">
            <Filter size={20} className="text-on-surface-variant" />
            <select 
              value={selectedBrandId || ''} 
              onChange={(e) => setSelectedBrandId(e.target.value || null)}
              className="bg-surface-container border border-outline-variant/30 text-on-surface rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50"
            >
              <option value="">All Brands</option>
              {brands.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
        )}
      </section>

      {error && (
        <div className="p-4 bg-error/10 border border-error/30 rounded-xl flex items-start gap-4">
          <AlertCircle className="text-error shrink-0 mt-0.5" size={24} />
          <div>
            <h4 className="text-on-surface font-bold mb-1">Error Loading Assets</h4>
            <p className="text-on-surface-variant text-sm">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-on-surface-variant">
          <Loader2 size={48} className="animate-spin mb-4 text-primary" />
          <p>Loading your library...</p>
        </div>
      ) : brands.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-on-surface-variant bg-surface-container-low rounded-xl border border-outline-variant/10">
          <ImageIcon size={48} className="mb-4 opacity-50" />
          <p className="text-lg">Your asset library is empty.</p>
          <p className="text-sm mt-2 opacity-70">Create a brand profile in the Brand DNA tab to get started.</p>
        </div>
      ) : (
        <div className="space-y-16">
          {displayedBrands.map(brand => {
            const brandAssets = assets.filter(a => a.brandId === brand.id);
            const generatedAssets = brandAssets.filter(a => a.type === 'generated');
            const logoAsset = brandAssets.find(a => a.tags.includes('brand-logo'));

            return (
              <section key={brand.id} className="bg-surface-container-low rounded-3xl border border-outline-variant/20 overflow-hidden shadow-sm">
                {/* Brand Profile Header */}
                <div className="p-8 border-b border-outline-variant/20 flex flex-col md:flex-row gap-8 items-start">
                  {/* Logo */}
                  <div className="w-32 h-32 shrink-0 bg-surface-container rounded-2xl border border-outline-variant/30 flex items-center justify-center overflow-hidden">
                    {logoAsset ? (
                      <img src={logoAsset.url} alt={`${brand.name} Logo`} className="w-full h-full object-contain p-4" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="text-on-surface-variant text-sm font-medium">No Logo</span>
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-6">
                    <div>
                      <h3 className="text-3xl font-headline font-bold text-on-surface">{brand.name}</h3>
                      <p className="text-sm text-on-surface-variant mt-2 max-w-2xl leading-relaxed">{brand.dna.persona.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-6">
                      {/* Colors */}
                      <div className="flex items-center gap-3">
                        <Palette size={16} className="text-on-surface-variant" />
                        <div className="flex gap-2">
                          <div className="w-8 h-8 rounded-full shadow-inner border border-outline-variant/20" style={{ backgroundColor: brand.dna.colors.primary }} title={`Primary: ${brand.dna.colors.primary}`}></div>
                          <div className="w-8 h-8 rounded-full shadow-inner border border-outline-variant/20" style={{ backgroundColor: brand.dna.colors.secondary }} title={`Secondary: ${brand.dna.colors.secondary}`}></div>
                        </div>
                      </div>

                      {/* Typography */}
                      <div className="flex items-center gap-3 bg-surface-container px-4 py-2 rounded-xl">
                        <TypeIcon size={16} className="text-on-surface-variant" />
                        <div>
                          <div className="text-xs font-bold text-on-surface">{brand.dna.typography.primaryHeadline}</div>
                          <div className="text-[10px] text-on-surface-variant">{brand.dna.typography.bodyCopy}</div>
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex items-center gap-3">
                        <Fingerprint size={16} className="text-on-surface-variant" />
                        <div className="flex flex-wrap gap-2">
                          {brand.dna.persona.tags.map((tag, idx) => (
                            <span key={idx} className="px-2 py-1 bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-widest rounded-md">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Generated Assets Grid */}
                <div className="p-8">
                  <h4 className="text-lg font-headline font-bold text-on-surface mb-6 flex items-center gap-2">
                    <ImageIcon size={20} className="text-primary" /> Generated Assets
                  </h4>
                  
                  {generatedAssets.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {generatedAssets.map((asset) => (
                        <div 
                          key={asset.id} 
                          className="group relative aspect-square rounded-xl overflow-hidden bg-surface-container border border-outline-variant/20 hover:border-primary/50 transition-colors cursor-pointer"
                          onClick={() => setFullscreenImage(asset.url)}
                        >
                          <img src={asset.url} alt="Generated Asset" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                            <div className="flex flex-wrap gap-1 mb-2">
                              {asset.tags.map((tag, idx) => (
                                <span key={idx} className="px-1.5 py-0.5 bg-primary/20 backdrop-blur-md text-primary text-[8px] font-bold uppercase tracking-widest rounded">
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <p className="text-[10px] text-on-surface-variant font-mono">
                              {new Date(asset.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-on-surface-variant italic">No assets generated for this brand yet.</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Fullscreen Image Modal */}
      {fullscreenImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 backdrop-blur-sm p-4 cursor-zoom-out"
          onClick={() => setFullscreenImage(null)}
        >
          <button 
            className="absolute top-6 right-6 p-2 bg-surface-container-high text-on-surface rounded-full hover:bg-surface-container-highest transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setFullscreenImage(null);
            }}
          >
            <X size={24} />
          </button>
          <img 
            src={fullscreenImage} 
            alt="Fullscreen Asset" 
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" 
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()} 
          />
        </div>
      )}
    </div>
  );
}
