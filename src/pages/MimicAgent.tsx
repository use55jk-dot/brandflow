import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Package, Wand2, Loader2, CheckCircle2, Library, X } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useAuth } from '../contexts/AuthContext';
import { AssetData } from '../services/firebaseService';
import { saveLocalAsset, getLocalAssets, getLocalBrands, LocalBrand } from '../services/localAssetService';
import { processFileForAI } from '../lib/imageUtils';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY2 || process.env.GEMINI_API_KEY });

type SelectedImage = { type: 'file', file: File } | { type: 'asset', asset: AssetData } | null;

export function MimicAgent() {
  const { user } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [brands, setBrands] = useState<LocalBrand[]>([]);
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);

  const [brandAssets, setBrandAssets] = useState<SelectedImage>(null);
  const [referenceImage, setReferenceImage] = useState<SelectedImage>(null);
  const [productImage, setProductImage] = useState<SelectedImage>(null);
  
  const [generatedResult, setGeneratedResult] = useState<{ url: string, description: string } | null>(null);

  const [userAssets, setUserAssets] = useState<AssetData[]>([]);
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [activeSelector, setActiveSelector] = useState<'brand' | 'reference' | 'product' | null>(null);

  const brandInputRef = useRef<HTMLInputElement>(null);
  const referenceInputRef = useRef<HTMLInputElement>(null);
  const productInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      getLocalBrands(user.uid).then(fetchedBrands => {
        setBrands(fetchedBrands);
        if (fetchedBrands.length > 0) {
          setSelectedBrandId(fetchedBrands[0].id);
        }
      });
    }
  }, [user]);

  useEffect(() => {
    if (user && selectedBrandId) {
      getLocalAssets(user.uid, selectedBrandId).then(setAssets => setUserAssets(setAssets));
    } else if (user) {
      getLocalAssets(user.uid).then(setAssets => setUserAssets(setAssets));
    }
  }, [user, selectedBrandId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<SelectedImage>>) => {
    if (e.target.files && e.target.files.length > 0) {
      setter({ type: 'file', file: e.target.files[0] });
    }
  };

  const openAssetModal = (selector: 'brand' | 'reference' | 'product') => {
    setActiveSelector(selector);
    setIsAssetModalOpen(true);
  };

  const selectAsset = (asset: AssetData) => {
    if (activeSelector === 'brand') setBrandAssets({ type: 'asset', asset });
    if (activeSelector === 'reference') setReferenceImage({ type: 'asset', asset });
    if (activeSelector === 'product') setProductImage({ type: 'asset', asset });
    setIsAssetModalOpen(false);
    setActiveSelector(null);
  };

  const getImageUrl = (selected: SelectedImage) => {
    if (!selected) return null;
    if (selected.type === 'file') return URL.createObjectURL(selected.file);
    return selected.asset.url;
  };

  const getImageName = (selected: SelectedImage) => {
    if (!selected) return '';
    if (selected.type === 'file') return selected.file.name;
    return `Library Asset (${new Date(selected.asset.timestamp).toLocaleDateString()})`;
  };

  const handleGenerate = async () => {
    if (!brandAssets || !referenceImage || !productImage || !user) {
      alert("Please provide all three required images and ensure you are logged in.");
      return;
    }

    setIsGenerating(true);
    setGeneratedResult(null);

    try {
      // Helper to get base64 from either File or URL
      const getBase64Part = async (selected: SelectedImage) => {
        if (selected.type === 'file') {
          // It's a new file, upload it first to save to library
          await saveLocalAsset(selected.file, 'uploaded', ['mimic-input'], user.uid, selectedBrandId || undefined);
          
          const processed = await processFileForAI(selected.file, 800, 800);
          return {
            inlineData: {
              data: processed.data,
              mimeType: processed.mimeType
            }
          };
        } else {
          // It's an existing asset URL, fetch it and convert to base64
          const res = await fetch(selected.asset.url);
          const blob = await res.blob();
          const file = new File([blob], 'asset.jpg', { type: blob.type || 'image/jpeg' });
          const processed = await processFileForAI(file, 800, 800);
          return {
            inlineData: {
              data: processed.data,
              mimeType: processed.mimeType
            }
          };
        }
      };

      const parts = await Promise.all([
        getBase64Part(brandAssets),
        getBase64Part(referenceImage),
        getBase64Part(productImage)
      ]);

      // Step 1: Generate a detailed prompt using the vision model
      const promptDescription = "You are an expert brand designer. Analyze the provided brand assets (first image), reference style (second image), and product (third image). Describe in detail how you would combine these to create a final, cohesive product advertisement. Be specific about composition, lighting, colors, and typography. Write this as a prompt for an image generation model. STRICTLY adhere to the style and cultural context of the brand assets. The visual aesthetic MUST strongly reflect this specific style. CRITICAL INSTRUCTION: DO NOT include any human models, people, or faces in the image. The image should ONLY contain the graphic designed photo featuring the product and relevant abstract or environmental background elements that match the brand's style.";

      const responseDesc = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: { parts: [...parts, { text: promptDescription }] }
      });

      const description = responseDesc.text || "Generated design description.";
      
      // Step 2: Generate the actual image using the image generation model
      const imageResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: description }],
        },
        config: {
          // @ts-ignore
          imageConfig: {
            aspectRatio: "1:1"
          },
        },
      });

      let savedAssetUrl = "";
      
      if (imageResponse.candidates && imageResponse.candidates[0].content.parts) {
        for (const part of imageResponse.candidates[0].content.parts) {
          if (part.inlineData) {
            const base64EncodeString = part.inlineData.data;
            const imageUrl = `data:${part.inlineData.mimeType};base64,${base64EncodeString}`;
            
            // Convert base64 to File and upload to Assets Library
            const res = await fetch(imageUrl);
            const blob = await res.blob();
            const file = new File([blob], `mimic-asset-${Date.now()}.png`, { type: 'image/png' });
            
            const savedAsset = await saveLocalAsset(file, 'generated', ['mimic-output'], user.uid, selectedBrandId || undefined);
            savedAssetUrl = savedAsset.url;
            break; // Just take the first one
          }
        }
      }

      if (savedAssetUrl) {
        setGeneratedResult({
          url: savedAssetUrl,
          description: description
        });
      } else {
        alert("Failed to generate image. Please try again.");
      }

    } catch (error) {
      console.error("Error generating output:", error);
      alert("Failed to generate output. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 relative">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-4xl font-headline font-bold text-on-surface tracking-tighter mb-2">The Mimic Agent</h2>
          <p className="text-on-surface-variant max-w-2xl text-sm">
            Replicate high-performing design styles instantly while staying perfectly aligned with your core brand identity.
          </p>
        </div>
        
        {brands.length > 0 && (
          <div className="flex items-center gap-4">
            <select 
              value={selectedBrandId || ''} 
              onChange={(e) => setSelectedBrandId(e.target.value)}
              className="bg-surface-container border border-outline-variant/30 text-on-surface rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50"
            >
              <option value="" disabled>Select a Brand</option>
              {brands.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Inputs */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Step 1: Brand Assets */}
          <div className="glass-panel p-6 rounded-xl border border-outline-variant/30 relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full transition-colors ${brandAssets ? 'bg-primary' : 'bg-primary/50 group-hover:bg-primary'}`}></div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold flex items-center gap-3 text-on-surface">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${brandAssets ? 'bg-primary text-on-primary' : 'bg-primary/10 text-primary'}`}>
                  {brandAssets ? <CheckCircle2 size={14} /> : '1'}
                </span> 
                Brand Assets
              </h3>
            </div>
            <input 
              type="file" 
              className="hidden" 
              ref={brandInputRef} 
              onChange={(e) => handleFileChange(e, setBrandAssets)}
              accept="image/*,.pdf"
            />
            <div className="flex gap-2">
              <div 
                onClick={() => brandInputRef.current?.click()}
                className={`flex-1 border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer ${brandAssets ? 'border-primary/50 bg-primary/5' : 'border-outline-variant/50 hover:bg-surface-container-high group-hover:border-primary/50'}`}
              >
                {brandAssets ? (
                  <div className="flex flex-col items-center">
                    <img src={getImageUrl(brandAssets) || ''} alt="Brand Asset" className="w-12 h-12 object-cover rounded mb-2" />
                    <p className="text-xs font-medium text-on-surface truncate w-full px-2">{getImageName(brandAssets)}</p>
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto mb-2 text-on-surface-variant group-hover:text-primary transition-colors" size={20} />
                    <p className="text-xs font-medium text-on-surface">Upload New</p>
                  </>
                )}
              </div>
              <div 
                onClick={() => openAssetModal('brand')}
                className="flex-1 border-2 border-dashed border-outline-variant/50 rounded-lg p-4 text-center transition-colors cursor-pointer hover:bg-surface-container-high hover:border-primary/50 flex flex-col items-center justify-center"
              >
                <Library className="mx-auto mb-2 text-on-surface-variant" size={20} />
                <p className="text-xs font-medium text-on-surface">Choose from Library</p>
              </div>
            </div>
          </div>

          {/* Step 2: Reference Image */}
          <div className="glass-panel p-6 rounded-xl border border-outline-variant/30 relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full transition-colors ${referenceImage ? 'bg-primary' : 'bg-primary/50 group-hover:bg-primary'}`}></div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold flex items-center gap-3 text-on-surface">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${referenceImage ? 'bg-primary text-on-primary' : 'bg-primary/10 text-primary'}`}>
                  {referenceImage ? <CheckCircle2 size={14} /> : '2'}
                </span> 
                Reference Image
              </h3>
            </div>
            <input 
              type="file" 
              className="hidden" 
              ref={referenceInputRef} 
              onChange={(e) => handleFileChange(e, setReferenceImage)}
              accept="image/*"
            />
            <div className="flex gap-2">
              <div 
                onClick={() => referenceInputRef.current?.click()}
                className={`flex-1 border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer ${referenceImage ? 'border-primary/50 bg-primary/5' : 'border-outline-variant/50 hover:bg-surface-container-high group-hover:border-primary/50'}`}
              >
                {referenceImage ? (
                  <div className="flex flex-col items-center">
                    <img src={getImageUrl(referenceImage) || ''} alt="Reference" className="w-12 h-12 object-cover rounded mb-2" />
                    <p className="text-xs font-medium text-on-surface truncate w-full px-2">{getImageName(referenceImage)}</p>
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto mb-2 text-on-surface-variant group-hover:text-primary transition-colors" size={20} />
                    <p className="text-xs font-medium text-on-surface">Upload New</p>
                  </>
                )}
              </div>
              <div 
                onClick={() => openAssetModal('reference')}
                className="flex-1 border-2 border-dashed border-outline-variant/50 rounded-lg p-4 text-center transition-colors cursor-pointer hover:bg-surface-container-high hover:border-primary/50 flex flex-col items-center justify-center"
              >
                <Library className="mx-auto mb-2 text-on-surface-variant" size={20} />
                <p className="text-xs font-medium text-on-surface">Choose from Library</p>
              </div>
            </div>
          </div>

          {/* Step 3: Product Image */}
          <div className="glass-panel p-6 rounded-xl border border-outline-variant/30 relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full transition-colors ${productImage ? 'bg-primary' : 'bg-primary/50 group-hover:bg-primary'}`}></div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold flex items-center gap-3 text-on-surface">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${productImage ? 'bg-primary text-on-primary' : 'bg-primary/10 text-primary'}`}>
                  {productImage ? <CheckCircle2 size={14} /> : '3'}
                </span> 
                Product Image
              </h3>
            </div>
            <input 
              type="file" 
              className="hidden" 
              ref={productInputRef} 
              onChange={(e) => handleFileChange(e, setProductImage)}
              accept="image/*"
            />
            <div className="flex gap-2">
              <div 
                onClick={() => productInputRef.current?.click()}
                className={`flex-1 border-2 border-dashed rounded-lg p-4 text-center transition-colors cursor-pointer ${productImage ? 'border-primary/50 bg-primary/5' : 'border-outline-variant/50 hover:bg-surface-container-high group-hover:border-primary/50'}`}
              >
                {productImage ? (
                  <div className="flex flex-col items-center">
                    <img src={getImageUrl(productImage) || ''} alt="Product" className="w-12 h-12 object-cover rounded mb-2" />
                    <p className="text-xs font-medium text-on-surface truncate w-full px-2">{getImageName(productImage)}</p>
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto mb-2 text-on-surface-variant group-hover:text-primary transition-colors" size={20} />
                    <p className="text-xs font-medium text-on-surface">Upload New</p>
                  </>
                )}
              </div>
              <div 
                onClick={() => openAssetModal('product')}
                className="flex-1 border-2 border-dashed border-outline-variant/50 rounded-lg p-4 text-center transition-colors cursor-pointer hover:bg-surface-container-high hover:border-primary/50 flex flex-col items-center justify-center"
              >
                <Library className="mx-auto mb-2 text-on-surface-variant" size={20} />
                <p className="text-xs font-medium text-on-surface">Choose from Library</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Output */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="glass-panel rounded-xl border border-outline-variant/30 flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden min-h-[500px] bg-surface-container-low/30">
            {/* Background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 blur-[100px] rounded-full pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col items-center text-center w-full max-w-2xl">
              {generatedResult ? (
                <div className="w-full text-left">
                  <div className="rounded-xl overflow-hidden border border-outline-variant/20 mb-6 bg-surface-container-high aspect-video relative">
                    <img src={generatedResult.url} alt="Generated Design" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                  </div>
                  <h3 className="text-xl font-headline font-bold text-on-surface mb-2">Design Concept</h3>
                  <div className="text-sm text-on-surface-variant leading-relaxed max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                    {generatedResult.description}
                  </div>
                  <button 
                    onClick={() => setGeneratedResult(null)}
                    className="mt-6 px-6 py-2 bg-surface-container-high text-on-surface rounded-lg text-sm font-bold hover:bg-surface-container-highest transition-colors"
                  >
                    Generate Another
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-20 h-20 rounded-full bg-surface-container-high border border-outline-variant/20 flex items-center justify-center mb-6 shadow-xl">
                    <Wand2 size={32} className="text-primary" />
                  </div>
                  <h3 className="text-2xl font-headline font-bold text-on-surface mb-3">Final Output</h3>
                  <p className="text-on-surface-variant text-sm mb-8 max-w-md">
                    Complete the three steps on the left to provide the agent with your brand DNA, style reference, and product.
                  </p>

                  <button 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="w-full max-w-md primary-gradient py-4 rounded-lg font-bold text-on-primary shadow-[0_0_20px_rgba(138,43,226,0.3)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Generating Design...
                      </>
                    ) : (
                      <>
                        <Wand2 size={20} />
                        Generate Output
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Asset Selection Modal */}
      {isAssetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-surface-container rounded-xl border border-outline-variant/30 w-full max-w-4xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-outline-variant/20">
              <h3 className="text-xl font-headline font-bold text-on-surface">Select from Library</h3>
              <button onClick={() => setIsAssetModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-full transition-colors">
                <X size={20} className="text-on-surface-variant" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              {userAssets.length === 0 ? (
                <div className="text-center py-12">
                  <Library className="mx-auto mb-4 text-on-surface-variant opacity-50" size={48} />
                  <p className="text-on-surface-variant">Your asset library is empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {userAssets.map(asset => (
                    <div 
                      key={asset.id} 
                      onClick={() => selectAsset(asset)}
                      className="group relative aspect-square rounded-lg overflow-hidden border border-outline-variant/20 cursor-pointer hover:border-primary transition-colors"
                    >
                      <img src={asset.url} alt="Asset" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-background/0 group-hover:bg-background/20 transition-colors flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 bg-primary text-on-primary text-xs font-bold px-3 py-1 rounded-full transform translate-y-2 group-hover:translate-y-0 transition-all">
                          Select
                        </div>
                      </div>
                      <div className="absolute top-2 left-2 px-2 py-1 bg-background/80 backdrop-blur text-[10px] font-bold uppercase tracking-widest rounded text-on-surface">
                        {asset.type}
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
