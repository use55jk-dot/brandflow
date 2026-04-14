import React, { useState, useRef, useEffect } from 'react';
import { Upload, Palette, Type as TypeIcon, Fingerprint, Copy, CheckCircle2, Loader2, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { useAuth } from '../contexts/AuthContext';
import { BrandDNAData } from '../services/firebaseService';
import { saveLocalAsset, saveLocalBrand, getLocalBrands, LocalBrand } from '../services/localAssetService';
import { processFileForAI } from '../lib/imageUtils';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY2 || process.env.GEMINI_API_KEY });

export function BrandDNA() {
  const { user } = useAuth();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAnalyzed, setIsAnalyzed] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [dnaData, setDnaData] = useState<BrandDNAData | null>(null);
  const [brandName, setBrandName] = useState('');
  const [savedBrands, setSavedBrands] = useState<LocalBrand[]>([]);
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadBrands = async () => {
      if (user) {
        const brands = await getLocalBrands(user.uid);
        setSavedBrands(brands);
        if (brands.length > 0 && !selectedBrandId) {
          setSelectedBrandId(brands[0].id);
          setDnaData(brands[0].dna);
          setIsAnalyzed(true);
        }
      }
    };
    loadBrands();
  }, [user]);

  const handleBrandSelect = (brandId: string) => {
    const brand = savedBrands.find(b => b.id === brandId);
    if (brand) {
      setSelectedBrandId(brand.id);
      setDnaData(brand.dna);
      setIsAnalyzed(true);
      setUploadedFiles([]);
    }
  };

  const handleNewBrand = () => {
    setSelectedBrandId(null);
    setDnaData(null);
    setIsAnalyzed(false);
    setUploadedFiles([]);
    setLogoFile(null);
    setBrandName('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files) as File[];
      setUploadedFiles(prev => [...prev, ...files]);
      setIsAnalyzed(false);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    if (uploadedFiles.length === 0 || !user || !brandName.trim()) {
      alert("Please provide a brand name and upload at least one asset.");
      return;
    }
    
    setIsAnalyzing(true);
    setIsAnalyzed(false);

    try {
      const imageParts = await Promise.all(
        uploadedFiles.map(async (file) => {
          try {
            const processed = await processFileForAI(file, 800, 800);
            return {
              inlineData: {
                data: processed.data,
                mimeType: processed.mimeType
              }
            };
          } catch (err) {
            console.error("Failed to process file:", err);
            throw err;
          }
        })
      );

      const prompt = "Analyze these brand assets and extract the core brand DNA. Identify the primary and secondary hex color codes, the primary headline and body copy typography styles, a short description of the brand persona, 3-4 uppercase tags representing the persona, a brief description of the visual rhythm, and confidence metrics (0-100) for color accuracy, type classification, and persona depth. Also, determine if a clear brand logo is present in the provided assets (logoFound: boolean).";

      const generatePromise = ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: { parts: [...imageParts, { text: prompt }] },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              colors: {
                type: Type.OBJECT,
                properties: {
                  primary: { type: Type.STRING, description: "Hex code for primary color, e.g., #FF0000" },
                  secondary: { type: Type.STRING, description: "Hex code for secondary color, e.g., #00FF00" }
                },
                required: ["primary", "secondary"]
              },
              typography: {
                type: Type.OBJECT,
                properties: {
                  primaryHeadline: { type: Type.STRING, description: "Font name for headlines" },
                  bodyCopy: { type: Type.STRING, description: "Font name for body copy" }
                },
                required: ["primaryHeadline", "bodyCopy"]
              },
              persona: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING, description: "Short paragraph describing the brand persona" },
                  tags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3-4 uppercase tags representing the persona"
                  }
                },
                required: ["description", "tags"]
              },
              metrics: {
                type: Type.OBJECT,
                properties: {
                  colorAccuracy: { type: Type.INTEGER, description: "Confidence score 0-100" },
                  typeClassification: { type: Type.INTEGER, description: "Confidence score 0-100" },
                  personaDepth: { type: Type.INTEGER, description: "Confidence score 0-100" }
                },
                required: ["colorAccuracy", "typeClassification", "personaDepth"]
              },
              visualRhythm: { type: Type.STRING, description: "Brief description of the visual rhythm" },
              logoFound: { type: Type.BOOLEAN, description: "True if a clear logo is found in the assets" }
            },
            required: ["colors", "typography", "persona", "metrics", "visualRhythm", "logoFound"]
          }
        }
      });

      const timeoutPromise = new Promise<any>((_, reject) => 
        setTimeout(() => reject(new Error("AI analysis timed out after 60 seconds. The image might be too large or the network is slow.")), 60000)
      );

      const response = await Promise.race([generatePromise, timeoutPromise]);

      if (response && response.text) {
        const parsedData = JSON.parse(response.text) as BrandDNAData;
        
        // Sanitize data
        if (typeof parsedData.visualRhythm === 'string' && parsedData.visualRhythm.length > 1000) {
          parsedData.visualRhythm = parsedData.visualRhythm.substring(0, 997) + '...';
        }
        if (!Array.isArray(parsedData.persona.tags)) {
          parsedData.persona.tags = ['BRAND'];
        }
        if (typeof parsedData.logoFound !== 'boolean') {
          parsedData.logoFound = false;
        }

        setDnaData(parsedData);
        setIsAnalyzed(true);
        
        if (user) {
          try {
            // If user explicitly uploaded a logo, override the AI's logoFound flag
            if (logoFile) {
              parsedData.logoFound = true;
            }

            const newBrand = await saveLocalBrand(user.uid, brandName, parsedData);
            setSelectedBrandId(newBrand.id);
            setSavedBrands(prev => [newBrand, ...prev]);
            
            if (logoFile) {
              await saveLocalAsset(logoFile, 'uploaded', ['brand-logo'], user.uid, newBrand.id);
            }

            alert(`Successfully analyzed brand and saved Brand DNA locally!`);
            setUploadedFiles([]); // Clear after successful save
            setLogoFile(null);
          } catch (err) {
            console.error("Failed to save brand profile locally:", err);
            alert("Failed to save Brand DNA locally.");
          }
        }
      }
    } catch (error: any) {
      console.error("Error analyzing brand assets:", error);
      alert("Failed to analyze brand assets: " + (error.message || String(error)));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0 && user && dnaData && selectedBrandId) {
      const file = e.target.files[0];
      try {
        await saveLocalAsset(file, 'uploaded', ['brand-logo'], user.uid, selectedBrandId);
        const updatedDna = { ...dnaData, logoFound: true };
        setDnaData(updatedDna);
        
        const brand = savedBrands.find(b => b.id === selectedBrandId);
        if (brand) {
          await saveLocalBrand(user.uid, brand.name, updatedDna, selectedBrandId);
          setSavedBrands(prev => prev.map(b => b.id === selectedBrandId ? { ...b, dna: updatedDna } : b));
        }
      } catch (err) {
        console.error("Failed to save logo locally:", err);
      }
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header Section */}
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-6xl font-headline font-bold text-on-surface tracking-tighter mb-4">Brand DNA</h2>
          <p className="text-on-surface-variant max-w-2xl text-lg leading-relaxed">
            Upload your logo and brand designs to extract your Brand DNA. This will create a summary saved in your brand profile in the Assets Library.
          </p>
        </div>
        
        {savedBrands.length > 0 && (
          <div className="flex items-center gap-4">
            <select 
              value={selectedBrandId || ''} 
              onChange={(e) => handleBrandSelect(e.target.value)}
              className="bg-surface-container border border-outline-variant/30 text-on-surface rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary/50"
            >
              <option value="" disabled>Select a Brand</option>
              {savedBrands.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <button 
              onClick={handleNewBrand}
              className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-bold rounded-lg hover:bg-primary/20 transition-colors whitespace-nowrap"
            >
              <Plus size={18} /> New Brand
            </button>
          </div>
        )}
      </header>

      {/* Missing Logo Alert */}
      {isAnalyzed && dnaData && !dnaData.logoFound && selectedBrandId && (
        <div className="mb-8 p-4 bg-secondary/10 border border-secondary/30 rounded-xl flex items-start gap-4">
          <AlertCircle className="text-secondary shrink-0 mt-0.5" size={24} />
          <div>
            <h4 className="text-on-surface font-bold mb-1">No Logo Detected</h4>
            <p className="text-on-surface-variant text-sm mb-3">
              Our AI couldn't clearly identify a primary logo in the uploaded assets. For the best results in the Mimic Agent, please upload your logo directly.
            </p>
            <input 
              type="file" 
              className="hidden" 
              ref={logoInputRef} 
              onChange={handleLogoUpload}
              accept="image/*"
            />
            <button 
              onClick={() => logoInputRef.current?.click()}
              className="px-4 py-2 bg-secondary text-on-secondary text-sm font-bold rounded-lg hover:brightness-110 transition-all"
            >
              Upload Logo
            </button>
          </div>
        </div>
      )}

      {/* Drop Zone Section */}
      {!selectedBrandId && (
        <section className="grid grid-cols-12 gap-8 mb-24">
          <div className="col-span-12 lg:col-span-8 group">
            <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">Brand Name</label>
                <input 
                  type="text" 
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g., Acme Corp"
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-lg px-4 py-3 text-on-surface focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-on-surface mb-2">Brand Logo (Optional)</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="file" 
                    className="hidden" 
                    id="logo-upload"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setLogoFile(e.target.files[0]);
                      }
                    }}
                    accept="image/*"
                  />
                  <label 
                    htmlFor="logo-upload"
                    className="px-4 py-3 bg-surface-container border border-outline-variant/30 rounded-lg text-on-surface hover:bg-surface-container-high cursor-pointer transition-colors flex-1 text-center font-medium"
                  >
                    {logoFile ? 'Change Logo' : 'Upload Logo'}
                  </label>
                  {logoFile && (
                    <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-2 rounded-lg">
                      <span className="text-xs truncate max-w-[100px]">{logoFile.name}</span>
                      <button onClick={() => setLogoFile(null)} className="hover:text-error">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept="image/*,.pdf"
              multiple
            />
            <div 
              onClick={() => !isAnalyzing && fileInputRef.current?.click()}
              className={`dashed-border min-h-[300px] rounded-xl flex flex-col items-center justify-center p-12 relative overflow-hidden transition-all duration-500 ${isAnalyzing ? 'cursor-wait opacity-80' : 'cursor-pointer hover:bg-surface-container-low/50'} bg-surface-container-low/30`}
            >
              <div className="relative z-10 flex flex-col items-center text-center w-full">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-transform duration-300 bg-surface-container-high text-primary group-hover:scale-110`}>
                  {isAnalyzing ? (
                    <Loader2 className="animate-spin" size={32} />
                  ) : (
                    <Upload size={32} />
                  )}
                </div>
                <h3 className="text-2xl font-headline font-bold text-on-surface mb-2">
                  {isAnalyzing ? 'Decoding DNA...' : 'Drop Assets'}
                </h3>
                <p className="text-on-surface-variant mb-4 max-w-sm">
                  {isAnalyzing ? 'Our AI is extracting colors, typography, and persona from your assets.' : 'Upload logos, style guides, or campaign imagery to synchronize your Brand DNA. You can select multiple files.'}
                </p>

                {!isAnalyzing && (
                  <button className="px-8 py-3 mt-4 bg-surface-container-highest border border-primary/30 text-primary font-headline font-bold rounded-lg hover:border-primary transition-colors">
                    Browse Files
                  </button>
                )}
              </div>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-bold text-on-surface mb-3">Selected Files ({uploadedFiles.length})</h4>
                <div className="flex flex-wrap gap-3">
                  {uploadedFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-surface-container px-3 py-2 rounded-lg border border-outline-variant/20">
                      <span className="text-xs text-on-surface-variant truncate max-w-[150px]">{file.name}</span>
                      <button onClick={(e) => { e.stopPropagation(); removeFile(idx); }} className="text-error hover:bg-error/10 p-1 rounded-full">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                
                <button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !brandName.trim()}
                  className="mt-8 w-full py-4 primary-gradient text-on-primary font-bold rounded-lg shadow-lg hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? <><Loader2 size={20} className="animate-spin" /> Analyzing...</> : 'Analyze & Save Brand'}
                </button>
              </div>
            )}
          </div>

          <div className="col-span-12 lg:col-span-4">
            <div className="p-8 rounded-xl bg-surface-container-high border border-outline-variant/10 h-full flex flex-col justify-center">
              <h3 className="font-headline text-xl font-bold text-on-surface mb-4">Why upload multiple assets?</h3>
              <ul className="space-y-4 text-on-surface-variant text-sm">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">1</div>
                  <p><strong>Consistency:</strong> The AI cross-references multiple images to find the true core colors, ignoring outliers.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">2</div>
                  <p><strong>Context:</strong> Seeing logos next to lifestyle imagery helps the AI understand your brand's persona.</p>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">3</div>
                  <p><strong>Typography:</strong> Multiple examples of text allow for more accurate font classification.</p>
                </li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Results Section */}
      {isAnalyzed && dnaData && (
        <section className="grid grid-cols-12 gap-8 animate-fade-in">
          {/* Colors */}
          <div className="col-span-12 md:col-span-4 space-y-6">
            <div className="glass-panel p-8 rounded-2xl border border-outline-variant/30 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
              <div className="flex items-center justify-between mb-8 relative z-10">
                <h3 className="text-2xl font-headline font-bold text-on-surface flex items-center gap-3">
                  <Palette className="text-primary" /> Palette
                </h3>
                <div className="text-xs font-mono bg-surface-container-highest px-2 py-1 rounded text-on-surface-variant">
                  {dnaData.metrics.colorAccuracy}% Match
                </div>
              </div>
              
              <div className="space-y-6 relative z-10">
                <div>
                  <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    <span>Primary</span>
                    <span>{dnaData.colors.primary}</span>
                  </div>
                  <div className="h-24 rounded-xl shadow-inner flex items-end justify-end p-3 group/color cursor-pointer transition-transform hover:scale-[1.02]" style={{ backgroundColor: dnaData.colors.primary }}>
                    <button className="bg-background/20 backdrop-blur-md p-2 rounded-lg text-white opacity-0 group-hover/color:opacity-100 transition-opacity hover:bg-background/40">
                      <Copy size={16} />
                    </button>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    <span>Secondary</span>
                    <span>{dnaData.colors.secondary}</span>
                  </div>
                  <div className="h-16 rounded-xl shadow-inner flex items-end justify-end p-3 group/color cursor-pointer transition-transform hover:scale-[1.02]" style={{ backgroundColor: dnaData.colors.secondary }}>
                    <button className="bg-background/20 backdrop-blur-md p-2 rounded-lg text-white opacity-0 group-hover/color:opacity-100 transition-opacity hover:bg-background/40">
                      <Copy size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Typography */}
          <div className="col-span-12 md:col-span-4 space-y-6">
            <div className="glass-panel p-8 rounded-2xl border border-outline-variant/30 relative overflow-hidden group h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
              <div className="flex items-center justify-between mb-8 relative z-10">
                <h3 className="text-2xl font-headline font-bold text-on-surface flex items-center gap-3">
                  <TypeIcon className="text-secondary" /> Typography
                </h3>
                <div className="text-xs font-mono bg-surface-container-highest px-2 py-1 rounded text-on-surface-variant">
                  {dnaData.metrics.typeClassification}% Match
                </div>
              </div>
              
              <div className="space-y-8 relative z-10">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 block">Headline Font</span>
                  <div className="text-3xl font-headline text-on-surface truncate pb-2 border-b border-outline-variant/20">
                    {dnaData.typography.primaryHeadline}
                  </div>
                  <div className="text-4xl mt-4 text-on-surface opacity-80">Aa</div>
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 block">Body Font</span>
                  <div className="text-xl text-on-surface truncate pb-2 border-b border-outline-variant/20">
                    {dnaData.typography.bodyCopy}
                  </div>
                  <div className="text-2xl mt-4 text-on-surface opacity-80">Aa</div>
                </div>
              </div>
            </div>
          </div>

          {/* Persona */}
          <div className="col-span-12 md:col-span-4 space-y-6">
            <div className="glass-panel p-8 rounded-2xl border border-outline-variant/30 relative overflow-hidden group h-full">
              <div className="absolute top-0 right-0 w-32 h-32 bg-tertiary/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
              <div className="flex items-center justify-between mb-8 relative z-10">
                <h3 className="text-2xl font-headline font-bold text-on-surface flex items-center gap-3">
                  <Fingerprint className="text-tertiary" /> Persona
                </h3>
                <div className="text-xs font-mono bg-surface-container-highest px-2 py-1 rounded text-on-surface-variant">
                  {dnaData.metrics.personaDepth}% Match
                </div>
              </div>
              
              <div className="relative z-10">
                <p className="text-on-surface-variant leading-relaxed mb-6">
                  {dnaData.persona.description}
                </p>
                
                <div className="flex flex-wrap gap-2 mb-8">
                  {dnaData.persona.tags.map((tag, idx) => (
                    <span key={idx} className="px-3 py-1 bg-tertiary/10 text-tertiary text-xs font-bold uppercase tracking-widest rounded-full border border-tertiary/20">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-6 border-t border-outline-variant/20">
                  <span className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-3 block">Visual Rhythm</span>
                  <p className="text-sm text-on-surface italic border-l-2 border-tertiary/50 pl-4 py-1">
                    "{dnaData.visualRhythm}"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
