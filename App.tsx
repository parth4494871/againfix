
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
      console.error("Verification error in App component:", err);
      setError(err.message || 'An unexpected error occurred during verification.');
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
      
      <footer className="fixed bottom-0 left-0 right-0 p-3 text-center text-[10px] text-slate-600 border-t border-slate-800 bg-[#0d1117]/90 backdrop-blur-md z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <span>BERT + Search Grounding v2.6</span>
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Engine Ready</span>
            <span className="text-slate-500">Built for News Integrity</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
