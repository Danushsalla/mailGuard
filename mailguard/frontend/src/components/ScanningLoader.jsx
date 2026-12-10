import React, { useState, useEffect } from 'react';
import { Shield, Cpu, Binary, Search, CheckCircle } from 'lucide-react';

const STAGES = [
  { label: 'Tokenizing email headers & payload...', icon: Binary },
  { label: 'Normalizing URLs, IPs & currency entities...', icon: Search },
  { label: 'Extracting TF-IDF n-gram feature vectors...', icon: Cpu },
  { label: 'Scanning heuristic phishing indicators...', icon: Shield },
  { label: 'Synthesizing multi-class probabilities...', icon: CheckCircle },
];

export default function ScanningLoader() {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 450);
    return () => clearInterval(interval);
  }, []);

  const StageIcon = STAGES[currentStage].icon;

  return (
    <div className="glass-panel rounded-2xl p-8 border border-cyan-500/30 text-center max-w-xl mx-auto shadow-glow-cyan my-8">
      {/* Animated radar/shield container */}
      <div className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 animate-ping"></div>
        <div className="absolute inset-0 rounded-full border border-cyan-500/40 animate-pulse"></div>
        <div className="absolute inset-2 rounded-full border border-blue-500/30 animate-spin" style={{ animationDuration: '6s' }}></div>
        <div className="relative w-14 h-14 rounded-full bg-cyan-950/60 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
          <StageIcon className="w-7 h-7 animate-bounce" />
        </div>
      </div>

      <h3 className="text-lg font-bold text-white tracking-wide mb-1 font-mono">
        Neural Threat Scanner Active
      </h3>
      <p className="text-sm text-cyan-400 font-mono mb-6">
        {STAGES[currentStage].label}
      </p>

      {/* Progress track */}
      <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden p-0.5 border border-slate-700">
        <div
          className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-300 ease-out shadow-glow-cyan"
          style={{ width: `${((currentStage + 1) / STAGES.length) * 100}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-500 font-mono mt-3">
        <span>STAGE {currentStage + 1} OF {STAGES.length}</span>
        <span>ENGINE: TF-IDF + LOGISTIC REGRESSION</span>
      </div>
    </div>
  );
}

