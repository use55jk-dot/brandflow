import React, { useEffect, useState, useRef } from 'react';
import { Upload, Loader2, Image as ImageIcon, AlertCircle, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AssetData } from '../services/firebaseService';
import { getLocalAssets, saveLocalAsset } from '../services/localAssetService';

export function ProductsLibrary() {
  const { user } = useAuth();
  const [products, setProducts] = useState<AssetData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchProducts = async () => {
    if (user) {
      try {
        setError(null);
        const fetchedAssets = await getLocalAssets(user.uid);
        // Filter for assets specifically tagged as 'product'
        const productAssets = fetchedAssets.filter(a => a.tags.includes('product'));
        setProducts(productAssets);
      } catch (err: any) {
        console.error("Error fetching products:", err);
        setError(err.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [user]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !user) return;
    
    setIsUploading(true);
    setError(null);
    
    const files = Array.from(e.target.files);
    let successCount = 0;
    
    try {
      for (const file of files) {
        await saveLocalAsset(file, 'uploaded', ['product'], user.uid);
        successCount++;
      }
      await fetchProducts(); // Refresh the list
      alert(`Successfully uploaded ${successCount} product(s)!`);
    } catch (err: any) {
      console.error("Failed to upload products:", err);
      setError("Failed to upload some products. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-12">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="font-headline text-5xl font-bold tracking-tighter text-on-surface mb-4">Products</h2>
          <p className="text-on-surface-variant max-w-2xl text-lg leading-relaxed">
            Upload and manage your product photography. These images can be used in the Creative Studio and Mimic Agent.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileUpload}
            accept="image/*"
            multiple
          />
          <button 
            onClick={() => !isUploading && fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary font-bold rounded-lg hover:brightness-110 transition-all disabled:opacity-70"
          >
            {isUploading ? (
              <><Loader2 size={20} className="animate-spin" /> Uploading...</>
            ) : (
              <><Upload size={20} /> Upload Products</>
            )}
          </button>
        </div>
      </section>

      {error && (
        <div className="p-4 bg-error/10 border border-error/30 rounded-xl flex items-start gap-4">
          <AlertCircle className="text-error shrink-0 mt-0.5" size={24} />
          <div>
            <h4 className="text-on-surface font-bold mb-1">Error</h4>
            <p className="text-on-surface-variant text-sm">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-on-surface-variant">
          <Loader2 size={48} className="animate-spin mb-4 text-primary" />
          <p>Loading your products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-on-surface-variant bg-surface-container-low rounded-xl border border-outline-variant/10 dashed-border">
          <ImageIcon size={48} className="mb-4 opacity-50" />
          <p className="text-lg font-medium text-on-surface">No products found.</p>
          <p className="text-sm mt-2 opacity-70">Upload your first product photo to get started.</p>
          <button 
            onClick={() => !isUploading && fileInputRef.current?.click()}
            className="mt-6 px-6 py-2 bg-surface-container-high text-on-surface rounded-lg text-sm font-bold hover:bg-surface-container-highest transition-colors"
          >
            Browse Files
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {products.map((product) => (
            <div 
              key={product.id} 
              className="group relative aspect-square rounded-xl overflow-hidden bg-surface-container border border-outline-variant/20 hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => setFullscreenImage(product.url)}
            >
              <img src={product.url} alt="Product" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                <p className="text-[10px] text-on-surface-variant font-mono">
                  {new Date(product.timestamp).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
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
            alt="Fullscreen Product" 
            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" 
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()} 
          />
        </div>
      )}
    </div>
  );
}
