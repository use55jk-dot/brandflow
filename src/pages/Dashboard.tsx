import React, { useEffect, useState } from 'react';
import { ArrowRight, Zap, Box, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { BrandDNAData, AssetData } from '../services/firebaseService';
import { getLocalBrands, getLocalAssets, LocalBrand } from '../services/localAssetService';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { user } = useAuth();
  const [dnaData, setDnaData] = useState<BrandDNAData | null>(null);
  const [assets, setAssets] = useState<AssetData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (user) {
        try {
          const [fetchedBrands, fetchedAssets] = await Promise.all([
            getLocalBrands(user.uid),
            getLocalAssets(user.uid)
          ]);
          if (fetchedBrands.length > 0) {
            setDnaData(fetchedBrands[0].dna);
          }
          setAssets(fetchedAssets);
        } catch (error) {
          console.error("Error fetching dashboard data:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const generatedAssets = assets.filter(a => a.type === 'generated');
  const recentGenerated = generatedAssets.slice(0, 4);
  const uploadedAssets = assets.filter(a => a.type === 'uploaded');
  const recentUploaded = uploadedAssets.slice(0, 4);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section: Brand Health */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass rounded-xl p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] -mr-32 -mt-32"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-12">
              <div>
                <h2 className="text-on-surface-variant text-xs font-bold tracking-[0.2em] uppercase mb-2">Brand Resonance Score</h2>
                <div className="text-5xl font-headline font-bold text-on-surface">
                  {dnaData ? Math.round((dnaData.metrics.colorAccuracy + dnaData.metrics.typeClassification + dnaData.metrics.personaDepth) / 3) : '--'}
                  <span className="text-primary text-2xl ml-1">/100</span>
                </div>
              </div>
              <div className={`px-3 py-1 border rounded text-[10px] font-bold uppercase tracking-widest ${dnaData ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-surface-container-high border-outline-variant/20 text-on-surface-variant'}`}>
                {dnaData ? 'Active' : 'Pending'}
              </div>
            </div>
            <div className="flex gap-2 h-2 items-end">
              {[...Array(7)].map((_, i) => (
                <div key={i} className={`flex-1 h-full rounded-full transition-all duration-1000 ${dnaData && i < 5 ? 'bg-primary' : 'bg-surface-container-highest'}`}></div>
              ))}
            </div>
            <div className="mt-4 text-on-surface-variant text-xs">
              {dnaData ? 'Your Brand DNA is fully synchronized and ready for generation.' : 'Upload your Brand DNA to calculate your resonance score.'}
            </div>
          </div>
        </div>
        <div className="glass rounded-xl p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-on-surface-variant text-xs font-bold tracking-[0.2em] uppercase mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link to="/brand-dna" className="w-full flex items-center justify-between p-3 bg-surface-container-high rounded border border-outline-variant/10 hover:border-primary/40 transition-all group">
                <span className="text-sm font-medium text-on-surface">{dnaData ? 'Update Brand DNA' : 'Setup Brand DNA'}</span>
                <ArrowRight className="text-primary text-sm group-hover:translate-x-1 transition-transform" size={16} />
              </Link>
              <Link to="/creative-studio" className={`w-full flex items-center justify-between p-3 bg-surface-container-high rounded border border-outline-variant/10 hover:border-primary/40 transition-all group ${!dnaData ? 'opacity-50 pointer-events-none' : ''}`}>
                <span className="text-sm font-medium text-on-surface">Creative Studio</span>
                <ArrowRight className="text-primary text-sm group-hover:translate-x-1 transition-transform" size={16} />
              </Link>
              <Link to="/mimic-agent" className={`w-full flex items-center justify-between p-3 bg-surface-container-high rounded border border-outline-variant/10 hover:border-primary/40 transition-all group ${!dnaData ? 'opacity-50 pointer-events-none' : ''}`}>
                <span className="text-sm font-medium text-on-surface">Mimic Agent</span>
                <ArrowRight className="text-primary text-sm group-hover:translate-x-1 transition-transform" size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Real Assets Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Newly Generated Designs */}
        <div className="glass rounded-xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline font-bold text-lg text-on-surface flex items-center gap-2">
              <Zap className="text-primary" size={20} /> Newly Generated Designs
            </h3>
            <Link to="/assets" className="text-xs font-bold text-primary hover:underline">View All</Link>
          </div>
          
          {recentGenerated.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {recentGenerated.map(asset => (
                <div key={asset.id} className="aspect-square rounded-lg overflow-hidden border border-outline-variant/20 bg-surface-container-low">
                  <img src={asset.url} alt="Generated Design" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center bg-surface-container-low rounded-lg border border-dashed border-outline-variant/30">
              <Box className="text-on-surface-variant mb-4" size={32} />
              <h4 className="text-sm font-bold text-on-surface mb-1">No Designs Yet</h4>
              <p className="text-xs text-on-surface-variant mb-4">Head to the Creative Studio to generate your first design.</p>
              <Link to="/creative-studio" className="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-bold">
                Go to Creative Studio
              </Link>
            </div>
          )}
        </div>

        {/* Uploaded Assets (Products & Logos) */}
        <div className="glass rounded-xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline font-bold text-lg text-on-surface flex items-center gap-2">
              <ImageIcon className="text-primary" size={20} /> Uploaded Assets
            </h3>
            <Link to="/products" className="text-xs font-bold text-primary hover:underline">View Products</Link>
          </div>
          
          {recentUploaded.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {recentUploaded.map(asset => (
                <div key={asset.id} className="aspect-square rounded-lg overflow-hidden border border-outline-variant/20 bg-surface-container-low relative group">
                  <img src={asset.url} alt="Uploaded Asset" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent flex items-end p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                      {asset.tags.includes('product') ? 'Product' : 'Logo'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center bg-surface-container-low rounded-lg border border-dashed border-outline-variant/30">
              <ImageIcon className="text-on-surface-variant mb-4" size={32} />
              <h4 className="text-sm font-bold text-on-surface mb-1">No Assets Yet</h4>
              <p className="text-xs text-on-surface-variant mb-4">Upload products or logos to use in your designs.</p>
              <Link to="/products" className="px-4 py-2 bg-surface-container-high text-on-surface rounded-lg text-xs font-bold hover:bg-surface-container-highest">
                Upload Products
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
