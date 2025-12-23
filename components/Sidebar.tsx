import React from 'react';

interface SidebarProps {
  logs: string[];
  currentView: 'pipeline' | 'candidates' | 'jobs';
  onNavigate: (view: 'pipeline' | 'candidates' | 'jobs') => void;
  dataLoaded: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ logs, currentView, onNavigate, dataLoaded }) => {
  return (
    <aside className="w-80 bg-slate-900 text-white flex-col p-6 overflow-hidden shrink-0 hidden md:flex">
      <div className="mb-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <span className="text-xl font-bold tracking-tight">HR CORE v2.5</span>
      </div>

      <nav className="flex-1 space-y-1">
        <button 
          onClick={() => onNavigate('pipeline')}
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all font-semibold ${
            currentView === 'pipeline' 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
            : 'text-slate-400 hover:bg-white/5'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Matching Engine
        </button>
        
        <button 
          onClick={() => onNavigate('candidates')}
          disabled={!dataLoaded}
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all font-semibold disabled:opacity-30 disabled:cursor-not-allowed ${
            currentView === 'candidates' 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
            : 'text-slate-400 hover:bg-white/5'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          Candidates
        </button>

        <button 
          onClick={() => onNavigate('jobs')}
          disabled={!dataLoaded}
          className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all font-semibold disabled:opacity-30 disabled:cursor-not-allowed ${
            currentView === 'jobs' 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
            : 'text-slate-400 hover:bg-white/5'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          Job Positions
        </button>
      </nav>

      <div className="mt-8 pt-8 border-t border-white/10 flex flex-col h-1/2">
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Pipeline Execution Logs</h3>
        <div className="flex-1 overflow-y-auto font-mono text-[11px] space-y-2 text-slate-300 pr-2 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800">
          {logs.map((log, i) => (
            <div key={i} className="border-l-2 border-slate-700 pl-3 py-1 leading-relaxed animate-in fade-in duration-300">
              {log}
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;