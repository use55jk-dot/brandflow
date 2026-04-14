import React, { useState, useEffect } from 'react';
import { Square, Smartphone, MonitorPlay, Zap, RefreshCw, Download, Maximize2, Loader2, Image as ImageIcon, X } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useAuth } from '../contexts/AuthContext';
import { AssetData } from '../services/firebaseService';
import { saveLocalAsset, getLocalBrands, LocalBrand, getLocalAssets } from '../services/localAssetService';
import { processFileForAI } from '../lib/imageUtils';
import { Link } from 'react-router-dom';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY2 || process.env.GEMINI_API_KEY });

export function CreativeStudio() {
  const { user } = useAuth();
  const [brands, setBrands] = useState<LocalBrand[]>([]);
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  const [dnaData, setDnaData] = useState<BrandDNAData | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  
  const [prompt, setPrompt] = useState('');
  const [dimension, setDimension] = useState<'1:1' | '9:16' | '16:9'>('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<{url: string, id: string}[]>([]);
  
  const [selectedProduct, setSelectedProduct] = useState<AssetData | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [userProducts, setUserProducts] = useState<AssetData[]>([]);

  useEffect(() => {
    const fetchBrandsAndProducts = async () => {
      if (user) {
        const fetchedBrands = await getLocalBrands(user.uid);
        setBrands(fetchedBrands);
        if (fetchedBrands.length > 0) {
          setSelectedBrandId(fetchedBrands[0].id);
          setDnaData(fetchedBrands[0].dna);
        }
        
        const fetchedAssets = await getLocalAssets(user.uid);
        setUserProducts(fetchedAssets.filter(a => a.tags.includes('product')));
      }
      setLoadingProfile(false);
    };
    fetchBrandsAndProducts();
  }, [user]);

  const handleBrandSelect = (brandId: string) => {
    const brand = brands.find(b => b.id === brandId);
    if (brand) {
      setSelectedBrandId(brand.id);
      setDnaData(brand.dna);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      alert("Please enter an ad copy or intent.");
      return;
    }
    if (!user || !dnaData || !selectedBrandId) {
      alert("Please setup your Brand DNA first.");
      return;
    }
    if (!selectedProduct) {
      alert("Please select a product photo from the Products Library.");
      return;
    }

    setIsGenerating(true);
    try {
      // Get base64 of the selected product
      const res = await fetch(selectedProduct.url);
      const blob = await res.blob();
      const file = new File([blob], 'product.jpg', { type: blob.type || 'image/jpeg' });
      const processedProduct = await processFileForAI(file, 800, 800);

      const fullPrompt = `Create a high-quality social media asset featuring the provided product. 
      Intent: ${prompt}
      Brand Persona: ${dnaData.persona.description}
      Brand Tags: ${dnaData.persona.tags.join(', ')}
      Brand Colors: Primary ${dnaData.colors.primary}, Secondary ${dnaData.colors.secondary}
      Visual Rhythm: ${dnaData.visualRhythm}
      Style: STRICTLY adhere to the Brand Persona and Brand Tags. The visual aesthetic MUST strongly reflect this specific style and cultural context. Use the Brand Colors prominently.
      CRITICAL INSTRUCTION: DO NOT include any human models, people, or faces in the image. The image should ONLY contain the graphic designed photo featuring the product and relevant abstract or environmental background elements that match the brand's style.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: processedProduct.data, mimeType: processedProduct.mimeType } },
            { text: fullPrompt }
          ],
        },
        config: {
          // @ts-ignore
          imageConfig: {
            aspectRatio: dimension
          },
        },
      });

      const newImages = [];
      if (response.candidates && response.candidates[0].content.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const base64EncodeString = part.inlineData.data;
            const imageUrl = `data:${part.inlineData.mimeType};base64,${base64EncodeString}`;
            
            // Convert base64 to File and upload to Assets Library
            const res = await fetch(imageUrl);
            const blob = await res.blob();
            const file = new File([blob], `social-asset-${Date.now()}.png`, { type: 'image/png' });
            
            const savedAsset = await saveLocalAsset(file, 'generated', ['social-creator', dimension], user.uid, selectedBrandId);
            newImages.push({ url: savedAsset.url, id: savedAsset.id });
          }
        }
      }

      if (newImages.length > 0) {
        setGeneratedImages(prev => [...newImages, ...prev].slice(0, 3)); // Keep top 3
      } else {
        alert("No image was generated. Please try again.");
      }

    } catch (error) {
      console.error("Error generating image:", error);
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (generatedImages.length > 0 && generatedImages[0].url) {
      try {
        const response = await fetch(generatedImages[0].url);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `brandflow-asset-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (error) {
        console.error("Error downloading image:", error);
        alert("Failed to download image.");
      }
    }
  };

  return (
    <div className="grid grid-cols-12 gap-8">
      {/* Left Control Panel */}
      <div className="col-span-12 lg:col-span-5 flex flex-col gap-8">
        <div>
          <h3 className="font-headline text-3xl font-bold tracking-tight text-on-surface mb-2">Social Creator</h3>
          <p className="text-on-surface-variant text-sm">Design professional-grade social media assets powered by your Brand DNA.</p>
        </div>

        {/* Input Card */}
        <div className="p-8 rounded-xl bg-surface-container-high border border-outline-variant/10 shadow-lg">
          <label className="block text-xs font-bold uppercase tracking-widest text-primary mb-4">Ad Copy & Intent</label>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg p-4 text-on-surface text-sm focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all resize-none placeholder:text-outline" 
            placeholder="Describe your campaign focus, target audience, and key value proposition..." 
            rows={5}
          ></textarea>

          <div className="mt-8">
            <label className="block text-xs font-bold uppercase tracking-widest text-primary mb-4">Dimension Strategy</label>
            <div className="grid grid-cols-3 gap-3">
              <button 
                onClick={() => setDimension('1:1')}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg transition-all ${dimension === '1:1' ? 'bg-secondary-container/20 border border-secondary/30 text-secondary' : 'bg-surface-container-lowest border border-outline-variant/20 text-on-surface-variant hover:border-primary/50 hover:text-white'}`}
              >
                <Square size={24} />
                <span className="text-[10px] font-bold uppercase tracking-tighter">Post (1:1)</span>
              </button>
              <button 
                onClick={() => setDimension('9:16')}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg transition-all ${dimension === '9:16' ? 'bg-secondary-container/20 border border-secondary/30 text-secondary' : 'bg-surface-container-lowest border border-outline-variant/20 text-on-surface-variant hover:border-primary/50 hover:text-white'}`}
              >
                <Smartphone size={24} />
                <span className="text-[10px] font-bold uppercase tracking-tighter">Story (9:16)</span>
              </button>
              <button 
                onClick={() => setDimension('16:9')}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg transition-all ${dimension === '16:9' ? 'bg-secondary-container/20 border border-secondary/30 text-secondary' : 'bg-surface-container-lowest border border-outline-variant/20 text-on-surface-variant hover:border-primary/50 hover:text-white'}`}
              >
                <MonitorPlay size={24} />
                <span className="text-[10px] font-bold uppercase tracking-tighter">Ad (16:9)</span>
              </button>
            </div>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={isGenerating || !dnaData}
            className="w-full mt-8 py-4 cta-gradient text-on-primary-fixed font-bold tracking-widest rounded-lg flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(202,152,255,0.3)] hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <><Loader2 size={20} className="animate-spin" /> GENERATING...</>
            ) : (
              <><Zap size={20} className="fill-current" /> GENERATE</>
            )}
          </button>
        </div>

        {/* Brand Context Small Card */}
        <div className="p-6 rounded-xl bg-surface-container-low border border-outline-variant/5 flex flex-col gap-4">
          <div className="flex items-center gap-4 w-full">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 ${dnaData ? 'bg-primary/20 text-primary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
              {dnaData ? '✓' : '?'}
            </div>
            <div className="flex-1">
              <p className="text-xs text-on-surface font-bold mb-1">Active Brand Profile</p>
              {loadingProfile ? (
                <p className="text-[10px] text-on-surface-variant">Loading...</p>
              ) : brands.length > 0 ? (
                <select 
                  value={selectedBrandId || ''} 
                  onChange={(e) => handleBrandSelect(e.target.value)}
                  className="w-full bg-surface-container border border-outline-variant/30 text-on-surface rounded px-2 py-1 text-xs focus:ring-1 focus:ring-primary/50"
                >
                  {brands.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              ) : (
                <p className="text-[10px] text-on-surface-variant">No Brand DNA found</p>
              )}
            </div>
          </div>
          {!dnaData && !loadingProfile && (
            <Link to="/brand-dna" className="text-[10px] font-bold text-primary hover:underline ml-14">Setup</Link>
          )}

          <div className="border-t border-outline-variant/10 pt-4 mt-2">
            <p className="text-xs text-on-surface font-bold mb-2">Selected Product</p>
            {selectedProduct ? (
              <div className="flex items-center gap-3 bg-surface-container p-2 rounded-lg border border-outline-variant/20">
                <img src={selectedProduct.url} alt="Selected Product" className="w-12 h-12 object-cover rounded bg-surface-container-high" referrerPolicy="no-referrer" />
                <div className="flex-1">
                  <p className="text-[10px] text-on-surface-variant font-mono">Product Asset</p>
                </div>
                <button onClick={() => setSelectedProduct(null)} className="p-2 text-error hover:bg-error/10 rounded-lg transition-colors">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsProductModalOpen(true)}
                className="w-full py-2 border border-dashed border-outline-variant/50 rounded-lg text-xs font-bold text-on-surface-variant hover:text-primary hover:border-primary/50 transition-colors flex items-center justify-center gap-2"
              >
                <ImageIcon size={16} /> Select Product from Library
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right Visual Canvas (The Gallery) */}
      <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Preview Canvas</span>
          <div className="flex gap-2">
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !dnaData || !selectedProduct}
              className="p-2 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Regenerate"
            >
              <RefreshCw size={16} className={isGenerating ? "animate-spin" : ""} />
            </button>
            <button 
              onClick={handleDownload}
              disabled={generatedImages.length === 0}
              className="p-2 rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Download Primary Asset"
            >
              <Download size={16} />
            </button>
          </div>
        </div>

        {/* The Bento Gallery */}
        <div className="grid grid-cols-2 gap-6 h-full min-h-[600px]">
          {/* Primary Generation Placeholder */}
          <div className="col-span-2 row-span-2 relative rounded-xl overflow-hidden group border border-dashed border-outline-variant/30 flex items-center justify-center bg-surface-container-low/30">
            {generatedImages[0] ? (
              <img src={generatedImages[0].url} alt="Generated Asset 1" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
            ) : (
              <div className="text-center p-8">
                <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mx-auto mb-4">
                  <Zap className="text-on-surface-variant" size={24} />
                </div>
                <h4 className="text-lg font-headline font-bold text-on-surface mb-2">Awaiting Generation</h4>
                <p className="text-sm text-on-surface-variant">Configure your intent and click generate to create assets.</p>
              </div>
            )}
          </div>
          
          {/* Secondary Variations */}
          <div className="relative rounded-xl overflow-hidden group border border-dashed border-outline-variant/30 h-48 flex items-center justify-center bg-surface-container-low/30">
            {generatedImages[1] ? (
              <img src={generatedImages[1].url} alt="Generated Asset 2" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">Alt 01</span>
            )}
          </div>
          <div className="relative rounded-xl overflow-hidden group border border-dashed border-outline-variant/30 h-48 flex items-center justify-center bg-surface-container-low/30">
            {generatedImages[2] ? (
              <img src={generatedImages[2].url} alt="Generated Asset 3" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">Alt 02</span>
            )}
          </div>
        </div>
      </div>
      
      {/* Product Selection Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-surface-container rounded-xl border border-outline-variant/30 w-full max-w-4xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-outline-variant/20">
              <h3 className="text-xl font-headline font-bold text-on-surface">Select Product from Library</h3>
              <button onClick={() => setIsProductModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                <X size={20} className="text-on-surface-variant" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              {userProducts.length === 0 ? (
                <div className="text-center py-12">
                  <ImageIcon className="mx-auto mb-4 text-on-surface-variant opacity-50" size={48} />
                  <p className="text-on-surface-variant mb-4">Your products library is empty.</p>
                  <Link to="/products" className="px-6 py-2 bg-primary text-on-primary rounded-lg font-bold">
                    Go to Products Library
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {userProducts.map(product => (
                    <div 
                      key={product.id} 
                      onClick={() => {
                        setSelectedProduct(product);
                        setIsProductModalOpen(false);
                      }}
                      className="group relative aspect-square rounded-lg overflow-hidden border border-outline-variant/20 cursor-pointer hover:border-primary transition-colors"
                    >
                      <img src={product.url} alt="Product" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-background/0 group-hover:bg-background/20 transition-colors flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 bg-primary text-on-primary text-xs font-bold px-3 py-1 rounded-full transform translate-y-2 group-hover:translate-y-0 transition-all">
                          Select
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
