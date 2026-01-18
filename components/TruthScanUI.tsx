
import React from 'react';
import { LoadingState, VerificationResult } from '../types.ts';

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
  const isBusy = loadingState === LoadingState.ANALYZING || loadingState === LoadingState.SEARCHING;

  return (
    <div className="max-w-4xl mx-auto pt-16 px-6 pb-24">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center border border-blue-400/30 shadow-xl overflow-hidden">
          <span className="text-white font-bold text-2xl">TS</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-white">TruthScan</h1>
      </div>

      <div className="space-y-6 mb-12">
        <h2 className="text-2xl font-semibold text-slate-100 italic">"Detecting deception with AI"</h2>
        
        <div className="space-y-4 text-slate-400 leading-relaxed text-lg font-light">
          <p>
            This platform analyzes news veracity by merging <strong>BERT linguistic fingerprinting</strong> with <strong>real-time web intelligence</strong>.
          </p>
          <p className="text-sm border-l-2 border-blue-500 pl-4 py-1 bg-blue-500/5">
            BERT models (Pre-trained) identify stylistic markers of fake news, while Gemini's real-time search fills the 2021 knowledge gap for today's headlines.
          </p>
        </div>
      </div>

      {/* Input Section */}
      <div className="space-y-4 bg-[#161b22] p-6 rounded-xl border border-slate-800 shadow-lg">
        <label className="flex items-center gap-2 text-slate-300 font-medium text-sm uppercase tracking-wider">
          <span role="img" aria-label="input">📝</span> News Text Input
        </label>
        
        <div className="relative group">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste news headline or article body here for deep analysis..."
            className="w-full h-48 p-5 bg-[#0d1117] border border-slate-700 rounded-lg text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none shadow-inner"
            disabled={isBusy}
          />
        </div>

        <button
          onClick={onVerify}
          disabled={isBusy || !inputText.trim()}
          className={`
            w-full flex items-center justify-center gap-3 px-8 py-4 rounded-lg font-bold transition-all shadow-lg text-lg
            ${isBusy || !inputText.trim() 
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-500 text-white active:scale-[0.98]'}
          `}
        >
          {isBusy ? (
            <>
              <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Hybrid Engine Analyzing...</span>
            </>
          ) : (
            <>
              <span role="img" aria-label="search">🛡️</span> Run Authenticity Audit
            </>
          )}
        </button>
      </div>

      {/* Results Section */}
      {(result || error) && (
        <div className="mt-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {error ? (
            <div className="p-5 bg-red-900/10 border border-red-800/50 rounded-lg text-red-300 flex flex-col gap-2">
              <div className="flex items-center gap-2 font-bold">
                <span className="text-xl">⚠️</span> Analysis Failed
              </div>
              <p className="text-sm text-red-400/80">
                {error} (Ensure your API_KEY is correctly set in the environment).
              </p>
            </div>
          ) : result && (
            <div className="bg-[#161b22] border border-slate-700 rounded-xl overflow-hidden shadow-2xl">
              {/* Verdict Header */}
              <div className={`px-6 py-5 flex items-center justify-between border-b border-slate-800/50 ${
                result.verdict === 'REAL' ? 'bg-green-600/10 text-green-400' : 
                result.verdict === 'FAKE' ? 'bg-red-600/10 text-red-400' : 
                'bg-yellow-600/10 text-yellow-400'
              }`}>
                <div className="flex items-center gap-3">
                  <span className={`w-4 h-4 rounded-full ${
                    result.verdict === 'REAL' ? 'bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.6)]' : 
                    result.verdict === 'FAKE' ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.6)]' : 
                    'bg-yellow-500 shadow-[0_0_12px_rgba(234,179,8,0.6)]'
                  }`} />
                  <span className="font-black text-xl tracking-tighter uppercase">Verdict: {result.verdict}</span>
                </div>
                <div className="px-3 py-1 bg-black/30 rounded-full text-xs font-mono font-bold">
                  {result.confidence}% Match
                </div>
              </div>

              {/* Analysis Content */}
              <div className="p-8 space-y-8">
                <div>
                  <h4 className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em] mb-3">Engine Explanation</h4>
                  <p className="text-slate-200 leading-relaxed text-lg">
                    {result.explanation}
                  </p>
                </div>

                {result.sources.length > 0 && (
                  <div>
                    <h4 className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em] mb-4">Verification Sources</h4>
                    <div className="grid gap-3">
                      {result.sources.map((source, idx) => (
                        <a 
                          key={idx}
                          href={source.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-4 bg-slate-800/30 hover:bg-slate-800/60 border border-slate-700/50 rounded-lg transition-all group"
                        >
                          <div className="flex flex-col gap-0.5 max-w-[90%]">
                            <span className="text-blue-400 font-medium truncate">{source.title || "External Source"}</span>
                            <span className="text-slate-500 text-xs truncate italic">{source.uri}</span>
                          </div>
                          <span className="text-slate-600 group-hover:text-blue-400 transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-slate-800/50 flex justify-between items-center text-[10px] text-slate-500 uppercase font-bold tracking-widest">
                  <span>Timestamp: {result.analysisTime}</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded">BERT+Gemini Hybrid</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
