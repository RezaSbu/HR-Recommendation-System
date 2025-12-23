import React from 'react';
import { PipelineStage } from '../types';

interface StageProgressProps {
  currentStage: PipelineStage;
}

const STAGES = [
  { id: 1, name: 'Routing' },
  { id: 2, name: 'Validation' },
  { id: 3, name: 'Parsing' },
  { id: 4, name: 'Ontology' },
  { id: 5, name: 'Graph' },
  { id: 6, name: 'Embedding' },
  { id: 7, name: 'Reasoning' },
  { id: 8, name: 'L2R' },
  { id: 9, name: 'Explain' },
  { id: 10, name: 'Audit' },
  { id: 11, name: 'Final' },
];

const StageProgress: React.FC<StageProgressProps> = ({ currentStage }) => {
  return (
    <div className="w-full py-4 overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100 pb-8">
      <div className="flex items-start justify-between relative min-w-[900px] px-4">
        <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-200 -z-10"></div>
        <div className="absolute top-5 left-0 h-0.5 bg-indigo-600 -z-10 transition-all duration-700" style={{ width: `calc(${(currentStage - 1) / (STAGES.length - 1) * 100}% - 1rem)` }}></div>
        {STAGES.map((stage) => {
          const isActive = currentStage >= stage.id;
          const isCurrent = currentStage === stage.id;
          
          return (
            <div key={stage.id} className="flex flex-col items-center group text-center w-20">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-500 bg-slate-100 ${
                  isActive ? 'border-indigo-600 text-indigo-600 scale-110' : 'border-slate-300 text-slate-300'
                } ${isCurrent ? 'ring-4 ring-indigo-200' : ''}`}
              >
                {isActive && currentStage > stage.id ? (
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <span className="text-xs font-extrabold">{stage.id}</span>
                )}
              </div>
              <span className={`text-[10px] mt-2 font-black uppercase tracking-widest leading-tight transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
                {stage.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StageProgress;