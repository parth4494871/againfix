
import { GoogleGenAI } from "@google/genai";
import { VerificationResult } from "../types.ts";

export class GeminiService {
  async verifyNews(text: string): Promise<VerificationResult> {
    try {
      // Access the key. In these environments, process.env.API_KEY is usually 
      // injected by the build tool or provided globally.
      const apiKey = (typeof process !== 'undefined' ? process.env?.API_KEY : undefined) || (window as any).process?.env?.API_KEY;
      
      if (!apiKey) {
        throw new Error("API_KEY is missing. Ensure you have added it to Vercel Environment Variables and re-deployed.");
      }

      // Initialize with the mandatory named parameter
      const ai = new GoogleGenAI({ apiKey });
      
      // Use gemini-3-flash-preview for high-speed, grounded analysis
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `
          HYBRID ANALYSIS REQUEST:
          1. BERT-STYLE ANALYSIS: Evaluate the linguistic patterns of the input below. Look for sensationalism, biased syntax, and emotional manipulation typical of misinformation.
          2. REAL-TIME SEARCH: Cross-reference the core claims with current news reports (post-2021).
          
          INPUT TEXT: "${text}"

          RESPONSE FORMAT (REQUIRED):
          VERDICT: [REAL | FAKE | MISLEADING | UNVERIFIED]
          CONFIDENCE: [Score 0-100]
          REASONING: [Explain why BERT patterns and search findings lead to this conclusion]
        `,
        config: {
          tools: [{ googleSearch: {} }],
          // NOTE: Per instructions, we do not use responseMimeType: "application/json" 
          // when using googleSearch to avoid formatting conflicts.
        },
      });

      const output = response.text || "";
      
      // Extraction logic using Regex to handle potential grounded text responses
      const verdictMatch = output.match(/VERDICT:\s*(REAL|FAKE|MISLEADING|UNVERIFIED)/i);
      const confidenceMatch = output.match(/CONFIDENCE:\s*(\d+)/i);
      const reasoningMatch = output.match(/REASONING:\s*([\s\S]*)/i);

      const verdict = (verdictMatch ? verdictMatch[1].toUpperCase() : 'UNVERIFIED') as any;
      const confidence = confidenceMatch ? parseInt(confidenceMatch[1], 10) : 50;
      const explanation = reasoningMatch ? reasoningMatch[1].trim() : output;

      // Extract URLs from grounding metadata for the UI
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
      console.error("Gemini Service Error:", error);
      // If the error is a 403, it's usually an API Key issue
      if (error.message?.includes('403') || error.message?.includes('API_KEY')) {
        throw new Error("Authentication Failed: The API key provided is either invalid or not authorized for Search Grounding.");
      }
      throw new Error(error.message || "The engine encountered an issue while analyzing the data.");
    }
  }
}

export const geminiService = new GeminiService();
