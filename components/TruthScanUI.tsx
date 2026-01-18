
import React from 'react';
import { LoadingState, VerificationResult } from '../types';

interface TruthScanUIProps {
  inputText: string;
  setInputText: (val: string) => void;
  onVerify: () => void;
  result: VerificationResult | null;
  loadingState: LoadingState;
  error: string | null;
}

export const TruthScanUI: React.FC<TruthScanUIProps> = ({
  inputText,
  setInputText,
  onVerify,
  result,
  loadingState,
  error
}) => {
  const isIdle = loadingState === LoadingState.IDLE || loadingState === LoadingState.ERROR;
  const isBusy = loadingState === LoadingState.ANALYZING || loadingState === LoadingState.SEARCHING;

  return (
    <div className="max-w-4xl mx-auto pt-16 px-6 pb-24">
      {/* Top Header Section as per screenshot */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-slate-800 rounded flex items-center justify-center border border-slate-700 shadow-xl overflow-hidden">
          <img 
            src="https://picsum.photos/seed/news/200/200" 
            alt="TruthScan Logo" 
            className="w-full h-full object-cover opacity-80"
          />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-white">TruthScan</h1>
      </div>

      <div className="space-y-6 mb-12">
        <h2 className="text-2xl font-semibold text-slate-100">AI Fake News Detection System</h2>
        
        <div className="space-y-4 text-slate-400 leading-relaxed text-lg font-light">
          <p>
            Enter a news headline or article to check whether it is Fake or Real using an AI-based text classification model.
          </p>
          <p>
            This system utilizes the BERT (Bidirectional Encoder Representations from Transformers) algorithm for natural language processing and text classification. 
            <span className="text-blue-400 ml-1">Enhanced with real-time web verification to ensure accuracy.</span>
          </p>
        </div>
      </div>

      {/* Input Section */}
      <div className="space-y-4">
        <label className="flex items-center gap-2 text-slate-300 font-medium">
          <span role="img" aria-label="input">📝</span> Enter News Text
        </label>
        
        <div className="relative group">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste a news headline or article here..."
            className="w-full h-48 p-5 bg-[#161b22] border border-slate-700 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none shadow-inner"
            disabled={isBusy}
          />
          {inputText && (
            <button 
              onClick={() => setInputText('')}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        <button
          onClick={onVerify}
          disabled={isBusy || !inputText.trim()}
          className={`
            flex items-center justify-center gap-3 px-8 py-3 rounded-lg font-semibold transition-all shadow-lg
            ${isBusy || !inputText.trim() 
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-500 text-white active:scale-95'}
          `}
        >
          {isBusy ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Analyzing with BERT...</span>
            </>
          ) : (
            <>
              <span role="img" aria-label="search">🔍</span> Check Authenticity
            </>
          )}
        </button>
      </div>

      {/* Results Section */}
      {(result || error) && (
        <div className="mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {error ? (
            <div className="p-4 bg-red-900/20 border border-red-800 rounded-lg text-red-200 flex items-center gap-3">
              <span className="text-xl">⚠️</span> {error}
            </div>
          ) : result && (
            <div className="bg-[#161b22] border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
              {/* Verdict Header */}
              <div className={`px-6 py-4 flex items-center justify-between ${
                result.verdict === 'REAL' ? 'bg-green-600/20' : 
                result.verdict === 'FAKE' ? 'bg-red-600/20' : 
                'bg-yellow-600/20'
              }`}>
                <div className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full animate-pulse ${
                    result.verdict === 'REAL' ? 'bg-green-500' : 
                    result.verdict === 'FAKE' ? 'bg-red-500' : 
                    'bg-yellow-500'
                  }`} />
                  <span className="font-bold text-lg tracking-wider">VERDICT: {result.verdict}</span>
                </div>
                <div className="text-sm font-mono text-slate-400">
                  Confidence: {result.confidence}%
                </div>
              </div>

              {/* Analysis Content */}
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">AI Explanation</h4>
                  <p className="text-slate-200 leading-relaxed italic">
                    "{result.explanation}"
                  </p>
                </div>

                {result.sources.length > 0 && (
                  <div>
                    <h4 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-3">Verified Sources (Real-time Grounding)</h4>
                    <div className="grid gap-2">
                      {result.sources.map((source, idx) => (
                        <a 
                          key={idx}
                          href={source.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded transition-colors group"
                        >
                          <span className="text-blue-400 text-sm truncate max-w-[80%]">{source.title || source.uri}</span>
                          <span className="text-slate-500 group-hover:text-slate-300">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500">
                  <span>Processed at {result.analysisTime}</span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500" /> Hybrid ML Engine
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
