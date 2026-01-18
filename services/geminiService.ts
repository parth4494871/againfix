
import { GoogleGenAI, Type } from "@google/genai";
import { VerificationResult } from "../types.ts";

export class GeminiService {
  async verifyNews(text: string): Promise<VerificationResult> {
    try {
      // Obtain the key directly from the environment as required
      const apiKey = process.env.API_KEY;
      
      if (!apiKey) {
        console.error("API_KEY is missing from environment variables.");
        throw new Error("API configuration error");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Using gemini-3-flash-preview for fast, real-time news analysis
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          TASK: Act as a high-precision Fake News Detector using a Hybrid Analysis approach.
          
          CONTEXT: You are simulating a system that combines BERT (Bidirectional Encoder Representations from Transformers) linguistic patterns with Real-Time Web Grounding. 
          
          ANALYSIS STEPS:
          1. BERT-Linguistic Fingerprinting: Identify semantic features common in misinformation (e.g., specific bias patterns, sensationalist syntax, emotive grounding).
          2. Real-Time Verification: Use the googleSearch tool to find the LATEST reports on this topic (today's news).
          
          INPUT TEXT: "${text}"

          Respond ONLY in JSON format:
          {
            "verdict": "REAL" | "FAKE" | "UNVERIFIED" | "MISLEADING",
            "confidence": number (0-100),
            "explanation": "Briefly state the BERT-style linguistic findings and cross-referenced search evidence."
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
      
      // Extract grounding sources for transparency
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
      console.error("News Verification Error:", error);
      throw error;
    }
  }
}

export const geminiService = new GeminiService();
