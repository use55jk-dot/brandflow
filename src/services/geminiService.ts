/// <reference types="vite/client" />
import { GoogleGenAI } from '@google/genai';

// Initialize the Gemini API client
// Note: In a real production app, this should ideally be handled server-side
// to protect the API key, but for this preview environment we use the injected key.
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY2 || process.env.GEMINI_API_KEY });

export interface BrandDNAAnalysis {
  colors: string[];
  style_vibe: string;
  fonts: string[];
}

/**
 * Converts a File object to a base64 string for the Gemini API.
 */
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Analyzes a brand image (logo, style guide, campaign imagery) to extract Brand DNA.
 */
export const analyzeBrandDNA = async (file: File): Promise<BrandDNAAnalysis> => {
  try {
    const imagePart = await fileToGenerativePart(file);
    
    const prompt = `
      You are an expert Brand Strategist and Art Director. Analyze the provided image (which could be a logo, style guide, or campaign imagery) and extract the core "Brand DNA".
      
      Return ONLY a valid JSON object with the following structure, and no markdown formatting or extra text:
      {
        "colors": ["#HEX1", "#HEX2", "#HEX3"], // Extract 3-5 dominant hex colors
        "style_vibe": "A concise description of the brand persona (e.g., Minimalist Luxury, Cyberpunk Streetwear, Corporate Tech)",
        "fonts": ["Font Name 1", "Font Name 2"] // Suggest 2 typography styles that match the vibe (e.g., "Space Grotesk", "Inter", "Playfair Display")
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: [
        { role: 'user', parts: [imagePart, { text: prompt }] }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    const analysis: BrandDNAAnalysis = JSON.parse(text);
    return analysis;
  } catch (error) {
    console.error("Error analyzing Brand DNA:", error);
    throw error;
  }
};
