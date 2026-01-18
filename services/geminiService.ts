
import { GoogleGenAI, Type } from "@google/genai";
import { VerificationResult } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async verifyNews(text: string): Promise<VerificationResult> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          Analyze the following news text using a hybrid approach:
          1. BERT-inspired Linguistic Analysis: Examine semantic structure, clickbait patterns, and stylistic markers common in fake news.
          2. Real-time Fact Checking: Use the integrated Google Search tool to verify claims against current events and credible sources.

          NEWS TEXT TO ANALYZE:
          "${text}"

          Respond ONLY in the following JSON format:
          {
            "verdict": "REAL" | "FAKE" | "UNVERIFIED" | "MISLEADING",
            "confidence": number (0-100),
            "explanation": "Brief explanation of why this verdict was reached, mentioning linguistic markers and search results."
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
