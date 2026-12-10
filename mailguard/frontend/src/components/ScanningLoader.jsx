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
    }, 350);
    return () => clearInterval(interval);
  }, []);

  const StageIcon = STAGES[currentStage].icon;
  const pct = Math.round(((currentStage + 1) / STAGES.length) * 100);

  return (
    <div
      className="nb-card bg-white p-8 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="w-14 h-14 mx-auto mb-4 bg-[#FFDE00] border-2 border-[#111111] shadow-brutal-sm flex items-center justify-center">
        <StageIcon className="w-7 h-7 text-[#111111] stroke-[2.25]" aria-hidden="true" />
      </div>

      <h3 className="text-base font-bold text-[#111111] mb-1">
        Analyzing Email Threat Signals
      </h3>
      <p className="text-xs text-[#111111]/75 font-mono mb-5">
        {STAGES[currentStage].label}
      </p>

      <div className="w-full max-w-md mx-auto bg-[#FAF8F3] h-4 overflow-hidden border-2 border-[#111111]">
        <div
          className="bg-[#FFDE00] h-full border-r-2 border-[#111111] transition-all duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="text-[11px] text-[#111111]/65 font-mono mt-3">
        Stage {currentStage + 1} of {STAGES.length} • TF-IDF + Logistic Regression
      </div>
    </div>
  );
}
