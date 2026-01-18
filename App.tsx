
import React, { useState } from 'react';
import { TruthScanUI } from './components/TruthScanUI.tsx';
import { VerificationResult, LoadingState } from './types.ts';
import { geminiService } from './services/geminiService.ts';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async () => {
    if (!inputText.trim()) return;

    setLoadingState(LoadingState.ANALYZING);
    setError(null);
    setResult(null);

    try {
      const verificationResult = await geminiService.verifyNews(inputText);
      setResult(verificationResult);
      setLoadingState(LoadingState.COMPLETED);
    } catch (err: any) {
      console.error("Verification failed:", err);
      // Display the actual error message to help the user debug environment issues
      setError(err.message || 'An unexpected error occurred. Please try again later.');
      setLoadingState(LoadingState.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#e6edf3] selection:bg-blue-500/30">
      <TruthScanUI 
        inputText={inputText}
        setInputText={setInputText}
        onVerify={handleVerify}
        result={result}
        loadingState={loadingState}
        error={error}
      />
      
      {/* Footer Decoration */}
      <footer className="fixed bottom-0 left-0 right-0 p-4 text-center text-xs text-slate-500 border-t border-slate-800 bg-[#0d1117]/80 backdrop-blur-sm">
        TruthScan v2.5 • Hybrid BERT-Gemini Engine • Search Grounding Enabled
      </footer>
    </div>
  );
};

export default App;
