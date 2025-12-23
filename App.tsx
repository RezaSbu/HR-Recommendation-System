import React, { useState } from 'react';
import { PipelineStage, MatchResult } from './types';
import { parseRawContent, buildKnowledgeGraph, executeHybridReasoning } from './services/geminiService';
import Sidebar from './components/Sidebar';
import StageProgress from './components/StageProgress';
import DataUploader from './components/DataUploader';
import ResultView from './components/ResultView';
import CandidateListView from './components/CandidateListView';
import JobListView from './components/JobListView';

type ViewMode = 'pipeline' | 'candidates' | 'jobs';

const App: React.FC = () => {
  const [currentStage, setCurrentStage] = useState<PipelineStage>(PipelineStage.INPUT_ROUTING);
  const [viewMode, setViewMode] = useState<ViewMode>('pipeline');
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputData, setInputData] = useState<{ resumes: any[]; jobs: any[] } | null>(null);
  const [graphData, setGraphData] = useState<any>(null);
  const [results, setResults] = useState<MatchResult[]>([]);
  const [logs, setLogs] = useState<string[]>(["System initialized. Waiting for files (Raw or JSON)..."]);

  const addLog = (msg: string) => setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

  const processRawFiles = async (rawTexts: string[]) => {
    setIsProcessing(true);
    addLog("Phase 1-3: Routing, Validation and Semantic Parsing...");
    setCurrentStage(PipelineStage.SEMANTIC_PARSING);
    try {
      const parsed = await parseRawContent(rawTexts);
      parsed.resumes = parsed.resumes.map((r: any, i: number) => ({ ...r, id: r.id || `res-${i}` }));
      parsed.jobs = parsed.jobs.map((j: any, i: number) => ({ ...j, id: j.id || `job-${i}` }));
      
      setInputData(parsed);
      addLog(`Success: Parsed ${parsed.resumes.length} resumes and ${parsed.jobs.length} jobs.`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      addLog(`Parsing Error: ${errorMessage}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const executePipeline = async () => {
    if (!inputData) return;
    setIsProcessing(true);

    try {
      // Stage 4-6: Knowledge Construction
      addLog("Phase 4-5: Executing Ontology Mapping & Graph Construction...");
      setCurrentStage(PipelineStage.ONTOLOGY_MAPPING);
      const graph = await buildKnowledgeGraph(inputData.resumes, inputData.jobs);
      setGraphData(graph);
      addLog("Graph construction successful.");
      
      addLog("Phase 6: Generating Node Embeddings & Metadata Tagging...");
      setCurrentStage(PipelineStage.NODE_TAGGING_EMBEDDING);
      await new Promise(r => setTimeout(r, 600)); // Simulating DL calculation latency

      // Stage 7-9: Reasoning & Ranking
      addLog("Phase 7: Running Hybrid Reasoning (Rules + Transformer Sim)...");
      setCurrentStage(PipelineStage.HYBRID_REASONING);
      
      addLog("Phase 8-9: Learning-to-Rank Optimization...");
      setCurrentStage(PipelineStage.LEARNING_TO_RANK);
      
      const matchResults = await executeHybridReasoning(inputData.resumes, inputData.jobs, graph);
      setResults(matchResults);
      
      setCurrentStage(PipelineStage.RANKING_AND_EXPLAINABILITY);
      addLog("Ranking & Explainability generated.");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      addLog(`Pipeline Error: ${errorMessage}`);
      setCurrentStage(PipelineStage.INPUT_ROUTING);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetApp = () => {
    if (confirm("Are you sure you want to reset the entire pipeline?")) {
      setInputData(null);
      setResults([]);
      setGraphData(null);
      setCurrentStage(PipelineStage.INPUT_ROUTING);
      setViewMode('pipeline');
      setLogs(["System reset. Waiting for new data."]);
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      <Sidebar logs={logs} currentView={viewMode} onNavigate={setViewMode} dataLoaded={!!inputData} />
      
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 relative">
        <header className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight">HR Intellect Pro</h1>
            <p className="text-slate-500 font-mono text-xs sm:text-sm">ARCH: HYBRID-NEURAL-SYMBOLIC-v2.5</p>
          </div>
          {inputData && <button onClick={resetApp} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-all font-medium shadow-sm">Reset</button>}
        </header>

        {viewMode === 'pipeline' && (
          <>
            <StageProgress currentStage={currentStage} />
            <div className="grid grid-cols-1 gap-8 mt-12">
              {!inputData && <DataUploader onDataLoad={setInputData} onRawLoad={processRawFiles} />}

              {inputData && results.length === 0 && (
                <div className="bg-white p-12 rounded-3xl shadow-xl border border-slate-200 text-center animate-in zoom-in-95 duration-500">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-indigo-600 text-white mb-6 shadow-xl shadow-indigo-200">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h2 className="text-3xl font-black text-slate-800 mb-2">Knowledge Base Primed</h2>
                  <p className="text-slate-600 mb-8 max-w-md mx-auto">
                    {inputData.resumes.length} candidates and {inputData.jobs.length} jobs validated. 
                    Ready for Graph Construction and Hybrid Reasoning.
                  </p>
                  <button 
                    onClick={executePipeline}
                    disabled={isProcessing}
                    className={`px-12 py-5 rounded-2xl font-black text-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      isProcessing 
                      ? 'bg-slate-300 text-slate-500' 
                      : 'bg-slate-900 text-white hover:bg-black shadow-2xl shadow-slate-400/30 hover:-translate-y-1 active:translate-y-0'
                    }`}
                  >
                    {isProcessing ? 'Executing Advanced Pipeline...' : 'Run 11-Stage Matcher'}
                  </button>
                </div>
              )}

              {results.length > 0 && (
                <ResultView 
                  results={results} 
                  candidates={inputData?.resumes || []}
                  jobs={inputData?.jobs || []}
                  onFinalize={() => setCurrentStage(PipelineStage.FINAL_OUTPUT)}
                />
              )}
            </div>
          </>
        )}

        {viewMode === 'candidates' && inputData && <CandidateListView candidates={inputData.resumes} />}
        {viewMode === 'jobs' && inputData && <JobListView jobs={inputData.jobs} />}
      </main>
    </div>
  );
};

export default App;