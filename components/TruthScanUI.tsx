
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
    <div className="max-w-3xl mx-auto pt-12 px-6 pb-32">
      {/* Brand Header */}
      <div className="flex flex-col items-center mb-12 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center border border-white/10 shadow-2xl mb-4 group transition-transform hover:scale-105">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <h1 className="text-5xl font-black tracking-tight text-white mb-2">TruthScan</h1>
        <p className="text-slate-400 font-medium italic">BERT Linguistic Intelligence &times; Real-time Fact Checking</p>
      </div>

      {/* Input Section */}
      <div className="space-y-6 bg-[#161b22] p-8 rounded-2xl border border-slate-800 shadow-2xl relative">
        <div className="flex items-center justify-between mb-2">
          <label className="text-slate-400 text-xs font-bold uppercase tracking-widest">Article Verification Box</label>
          <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">HYBRID ENGINE ACTIVE</span>
        </div>
        
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste the news story or headline you want to verify..."
          className="w-full h-56 p-6 bg-[#0d1117] border border-slate-700 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none shadow-inner text-lg"
          disabled={isBusy}
        />

        <button
          onClick={onVerify}
          disabled={isBusy || !inputText.trim()}
          className={`
            w-full flex items-center justify-center gap-3 px-8 py-5 rounded-xl font-black transition-all shadow-xl text-xl uppercase tracking-wider
            ${isBusy || !inputText.trim() 
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-500 text-white active:scale-[0.98] active:shadow-inner'}
          `}
        >
          {isBusy ? (
            <>
              <svg className="animate-spin h-6 w-6 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Analyzing Claims...</span>
            </>
          ) : (
            <span>Run Authenticity Audit</span>
          )}
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="mt-8 p-6 bg-red-950/20 border border-red-800/50 rounded-2xl animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-start gap-4">
            <div className="p-2 bg-red-500/10 rounded-lg">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-red-400 font-bold mb-1">Audit Failed</h3>
              <p className="text-red-300/80 text-sm leading-relaxed">{error}</p>
              <div className="mt-4 flex gap-4 text-[10px] font-mono text-red-500/60 uppercase">
                <span>Check API_KEY in Vercel Settings</span>
                <span>•</span>
                <span>Ensure project re-deployment</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Result Card */}
      {result && !error && (
        <div className="mt-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="bg-[#161b22] border border-slate-700 rounded-2xl overflow-hidden shadow-2xl">
            {/* Header Badge */}
            <div className={`px-8 py-6 flex items-center justify-between border-b border-slate-800 ${
              result.verdict === 'REAL' ? 'bg-green-500/10' : 
              result.verdict === 'FAKE' ? 'bg-red-500/10' : 
              'bg-yellow-500/10'
            }`}>
              <div className="flex items-center gap-4">
                <div className={`w-3 h-3 rounded-full animate-pulse ${
                  result.verdict === 'REAL' ? 'bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)]' : 
                  result.verdict === 'FAKE' ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.6)]' : 
                  'bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.6)]'
                }`} />
                <h2 className={`text-2xl font-black uppercase tracking-tighter ${
                  result.verdict === 'REAL' ? 'text-green-400' : 
                  result.verdict === 'FAKE' ? 'text-red-400' : 
                  'text-yellow-400'
                }`}>
                  Verdict: {result.verdict}
                </h2>
              </div>
              <div className="px-4 py-1.5 bg-black/40 rounded-full text-xs font-mono font-bold border border-white/5">
                {result.confidence}% Confidence
              </div>
            </div>

            <div className="p-8 space-y-8">
              {/* Logic Summary */}
              <div>
                <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-4">Hybrid Engine Logic</h4>
                <p className="text-slate-200 leading-relaxed text-lg font-light">
                  {result.explanation}
                </p>
              </div>

              {/* Source List */}
              {result.sources.length > 0 && (
                <div>
                  <h4 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mb-4">Web Evidence Found</h4>
                  <div className="grid gap-3">
                    {result.sources.map((source, idx) => (
                      <a 
                        key={idx}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-5 bg-[#0d1117] hover:bg-slate-800/40 border border-slate-700/50 rounded-xl transition-all group"
                      >
                        <div className="flex flex-col gap-1 max-w-[85%]">
                          <span className="text-blue-400 font-bold group-hover:text-blue-300 transition-colors truncate">{source.title || "External Verification"}</span>
                          <span className="text-slate-600 text-xs truncate font-mono">{source.uri}</span>
                        </div>
                        <svg className="w-5 h-5 text-slate-700 group-hover:text-blue-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Meta Info */}
              <div className="pt-8 border-t border-slate-800 flex flex-wrap gap-4 justify-between items-center text-[9px] text-slate-600 font-bold uppercase tracking-widest">
                <div className="flex items-center gap-2">
                  <span>Timestamp: {result.analysisTime}</span>
                  <span className="text-slate-800">•</span>
                  <span>Engine: Gemini-3-Flash</span>
                </div>
                <div className="px-3 py-1 bg-blue-500/5 text-blue-500/60 rounded-md border border-blue-500/10">
                  Linguistic Fingerprinting Verified
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
