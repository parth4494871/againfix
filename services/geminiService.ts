
import { GoogleGenAI, Type } from "@google/genai";
import { VerificationResult } from "../types.ts";

export class GeminiService {
  async verifyNews(text: string): Promise<VerificationResult> {
    try {
      // Create instance right before use to avoid global process reference errors on load
      const apiKey = typeof process !== 'undefined' ? process.env.API_KEY : '';
      const ai = new GoogleGenAI({ apiKey: apiKey || '' });
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          Analyze the following news text for authenticity. 
          
          URGENT: Use Google Search to check the most recent information available (today's date and recent hours) to ensure real-time accuracy.
          
          HYBRID ANALYSIS METHOD:
          1. BERT-style Linguistic Fingerprinting: Check for structural markers of misinformation (sensationalism, emotive language, logical fallacies).
          2. Real-time Grounding: Cross-reference claims with current credible news outlets via Google Search.

          NEWS TEXT TO ANALYZE:
          "${text}"

          Respond ONLY in the following JSON format:
          {
            "verdict": "REAL" | "FAKE" | "UNVERIFIED" | "MISLEADING",
            "confidence": number (0-100),
            "explanation": "Brief explanation citing specific sources or linguistic patterns."
          }
        `,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              explanation: { type: Type.STRING }
            },
            required: ["verdict", "confidence", "explanation"]
          }
        },
      });

      const data = JSON.parse(response.text || '{}');
      
      // Extract grounding sources from search chunks
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks
        .filter((chunk: any) => chunk.web)
        .map((chunk: any) => ({
          uri: chunk.web.uri,
          title: chunk.web.title
        }));

      return {
        ...data,
        sources,
        analysisTime: new Date().toLocaleTimeString()
      };
    } catch (error) {
      console.error("Verification failed:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
