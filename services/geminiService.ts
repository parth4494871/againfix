
import { GoogleGenAI } from "@google/genai";
import { VerificationResult } from "../types.ts";

export class GeminiService {
  async verifyNews(text: string): Promise<VerificationResult> {
    try {
      // Safely access process.env to avoid ReferenceErrors in browser
      const env = (typeof process !== 'undefined' ? process.env : (window as any).process?.env) || {};
      const apiKey = env.API_KEY;
      
      if (!apiKey) {
        throw new Error("API_KEY is not configured in environment variables. Please check your Vercel settings.");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // We use gemini-3-flash-preview for the best balance of speed and grounding.
      // Note: When using googleSearch, it's safer to request text and extract the verdict manually
      // because search citations can sometimes interfere with strict JSON schemas.
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          Analyze the following news text for authenticity using a hybrid BERT + Real-time Search approach.
          
          STEP 1: Perform linguistic analysis (BERT style) looking for clickbait, sensationalism, and bias.
          STEP 2: Use Google Search to find the latest facts about this claim to bridge the pre-2021 knowledge gap.
          
          NEWS INPUT: "${text}"

          Provide your analysis in this format:
          VERDICT: [REAL/FAKE/MISLEADING/UNVERIFIED]
          CONFIDENCE: [0-100]
          EXPLANATION: [Your detailed reasoning citing linguistic markers and search results]
        `,
        config: {
          tools: [{ googleSearch: {} }],
          // Not using responseMimeType: "application/json" here to ensure 
          // search grounding metadata is returned correctly without conflicts.
        },
      });

      const fullText = response.text || "";
      
      // Manually extract fields from the formatted text response
      const verdictMatch = fullText.match(/VERDICT:\s*(REAL|FAKE|MISLEADING|UNVERIFIED)/i);
      const confidenceMatch = fullText.match(/CONFIDENCE:\s*(\d+)/i);
      const explanationMatch = fullText.match(/EXPLANATION:\s*([\s\S]*)/i);

      const verdict = (verdictMatch ? verdictMatch[1].toUpperCase() : 'UNVERIFIED') as any;
      const confidence = confidenceMatch ? parseInt(confidenceMatch[1], 10) : 70;
      const explanation = explanationMatch ? explanationMatch[1].trim() : fullText;

      // Extract grounding sources
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks
        .filter((chunk: any) => chunk.web)
        .map((chunk: any) => ({
          uri: chunk.web.uri,
          title: chunk.web.title
        }));

      return {
        verdict,
        confidence,
        explanation,
        sources,
        analysisTime: new Date().toLocaleTimeString()
      };
    } catch (error: any) {
      console.error("News Verification Error:", error);
      // Propagate the specific error message for better debugging
      throw new Error(error.message || "Unknown error during news analysis");
    }
  }
}

export const geminiService = new GeminiService();
