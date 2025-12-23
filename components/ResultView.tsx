import React, { useState, useMemo, useEffect } from 'react';
import { MatchResult, JobPosition, Candidate } from '../types';

interface ResultViewProps {
  results: MatchResult[];
  candidates: Candidate[];
  jobs: JobPosition[];
  onFinalize: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ results, candidates, jobs, onFinalize }) => {
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || "");
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, 'approve' | 'reject'>>({});
  const [showGlobalSummary, setShowGlobalSummary] = useState(false);

  useEffect(() => {
    if (jobs.length > 0 && !jobs.find(j => j.id === selectedJobId)) {
      setSelectedJobId(jobs[0].id);
    }
  }, [jobs, selectedJobId]);
  
  const getCandidateName = (id: string) => candidates.find(can => can.id === id)?.name || id;
  const getJobTitle = (id:string) => jobs.find(job => job.id === id)?.title || "Unknown Position";

  const activeResults = useMemo(() => {
    return results
      .filter(r => r.jobId === selectedJobId)
      .sort((a, b) => b.score - a.score);
  }, [results, selectedJobId]);

  useEffect(() => {
    if (activeResults.length > 0) {
        // If current selection is not in the new active list, reset it
        if (!activeResults.find(r => r.candidateId === selectedCandidateId)) {
            setSelectedCandidateId(activeResults[0].candidateId);
        }
    } else {
        setSelectedCandidateId(null);
    }
  }, [activeResults, selectedCandidateId]);

  const selectedMatch = useMemo(() => {
    if (!selectedCandidateId) return activeResults[0] || null;
    return activeResults.find(r => r.candidateId === selectedCandidateId) || activeResults[0] || null;
  }, [activeResults, selectedCandidateId]);

  const generateTextReport = () => {
    const date = new Date().toLocaleString();
    let report = `================================================================================\n`;
    report += `HR INTELLECT PRO: COMPREHENSIVE RECRUITMENT ANALYSIS\n`;
    report += `Generated: ${date}\n`;
    report += `================================================================================\n\n`;

    jobs.forEach((job) => {
      const jobTitle = getJobTitle(job.id);
      const jobMatches = results.filter(r => r.jobId === job.id).sort((a, b) => b.score - a.score);

      report += `JOB POSITION: ${jobTitle.toUpperCase()}\n`;
      report += `--------------------------------------------------------------------------------\n`;
      report += `| Rank | Candidate Name          | Score | Audit Status   |\n`;
      report += `--------------------------------------------------------------------------------\n`;

      jobMatches.forEach((match, index) => {
        const name = getCandidateName(match.candidateId).padEnd(23);
        const rank = (index + 1).toString().padEnd(4);
        const score = `${(match.score * 100).toFixed(0)}%`.padEnd(5);
        const status = (feedback[match.candidateId] || 'PENDING').toUpperCase().padEnd(14);
        report += `| ${rank} | ${name} | ${score} | ${status} |\n`;
      });

      report += `--------------------------------------------------------------------------------\n\n`;
    });

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `HR_Analysis_Report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showGlobalSummary) {
    return (
      <div className="space-y-8 animate-in zoom-in-95 duration-500">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-black text-slate-900">Final Intelligence Report</h2>
              <p className="text-slate-500 font-medium">Stage 11: Comprehensive Organization-wide Audit</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setShowGlobalSummary(false)} className="px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all">Back to Analysis</button>
              <button onClick={generateTextReport} className="px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-xl shadow-indigo-200 flex items-center gap-2 transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Download Report (.txt)
              </button>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50"><tr className="border-b border-slate-200"><th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500">Candidate</th><th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500">Target Position</th><th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-center">Score</th><th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500">Top Advantage</th><th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {results.sort((a, b) => b.score - a.score).map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-bold text-slate-800">{getCandidateName(r.candidateId)}</td>
                    <td className="p-4 font-medium text-slate-600">{getJobTitle(r.jobId)}</td>
                    <td className="p-4 text-center"><span className={`px-3 py-1 rounded-full text-xs font-black ${r.score > 0.8 ? 'bg-emerald-100 text-emerald-700' : r.score > 0.5 ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>{(r.score * 100).toFixed(0)}%</span></td>
                    <td className="p-4 text-sm text-slate-500 italic max-w-xs truncate">{r.pros[0] || "N/A"}</td>
                    <td className="p-4 text-right"><span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${feedback[r.candidateId] === 'approve' ? 'bg-emerald-500 text-white' : feedback[r.candidateId] === 'reject' ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-500'}`}>{feedback[r.candidateId] || 'Pending'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div><h2 className="text-2xl font-bold text-slate-800">Pipeline Ranking Matrix</h2><p className="text-slate-500">Stages 9-11: Final Decision Logic</p></div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col"><label className="text-[10px] font-bold text-slate-400 uppercase mb-1">Filter by Position</label>
            <select value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)} className="bg-slate-100 border-slate-200 rounded-lg px-4 py-2 font-semibold text-slate-700 focus:ring-2 ring-indigo-500 outline-none border">
              {jobs.map(job => (<option key={job.id} value={job.id}>{getJobTitle(job.id)}</option>))}
            </select>
          </div>
          <button onClick={() => { setShowGlobalSummary(true); onFinalize(); }} className="self-end bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">Finalize & Report</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4"><h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Ranking for: <span className="text-indigo-600">{getJobTitle(selectedJobId)}</span></h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
            {activeResults.length > 0 ? activeResults.map((match, idx) => (
              <div key={match.candidateId} onClick={() => setSelectedCandidateId(match.candidateId)} className={`p-5 rounded-2xl border transition-all relative overflow-hidden cursor-pointer ${selectedCandidateId === match.candidateId ? 'bg-white border-indigo-500 shadow-xl' : 'bg-white/70 border-slate-200 hover:border-slate-300 hover:bg-white'}`}>
                <div className={`absolute top-0 right-0 px-3 py-1 text-[10px] font-black uppercase rounded-bl-lg ${idx === 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>Rank #{idx + 1}</div>
                <div className="flex items-center justify-between mb-3 mt-2"><h4 className="font-bold text-slate-800 text-lg truncate pr-8">{getCandidateName(match.candidateId)}</h4><span className={`text-xl font-black ${match.score > 0.8 ? 'text-green-600' : 'text-indigo-600'}`}>{(match.score * 100).toFixed(0)}%</span></div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full"><div className={`h-full rounded-full transition-all duration-1000 ${match.score > 0.8 ? 'bg-green-500' : 'bg-indigo-500'}`} style={{ width: `${match.score * 100}%` }}></div></div>
              </div>
            )) : <div className="p-8 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 italic">No rankings for this position.</div>}
          </div>
        </div>
        <div className="lg:col-span-2">
          {selectedMatch ? (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in slide-in-from-right-4 duration-500">
              <div className="p-8 bg-slate-50 border-b border-slate-200"><div className="flex justify-between items-start"><div><h3 className="text-4xl font-black mb-1">{getCandidateName(selectedMatch.candidateId)}</h3><p className="text-indigo-600 font-bold uppercase tracking-widest text-sm">{getJobTitle(selectedJobId)}</p></div><div className="text-center"><span className="block text-5xl font-black text-indigo-600 leading-none">{(selectedMatch.score * 100).toFixed(0)}%</span><span className="text-[10px] font-bold text-slate-400 uppercase mt-1 block">Match</span></div></div></div>
              <div className="p-8 space-y-8">

                {selectedMatch.executiveSummary && (
                    <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Executive Summary</h4>
                        <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-200">
                            <p className="text-indigo-800 font-semibold text-lg leading-relaxed">
                                "{selectedMatch.executiveSummary}"
                            </p>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-6 rounded-2xl bg-emerald-50/50 border border-emerald-200"><h4 className="font-bold text-emerald-800 uppercase text-xs mb-4 flex items-center gap-2 tracking-widest"><div className="w-2 h-2 rounded-full bg-emerald-500"></div>Pros</h4><ul className="space-y-3">{selectedMatch.pros.map((pro, i) => (<li key={i} className="text-sm text-emerald-900 font-medium flex items-start gap-3"><svg className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>{pro}</li>))}</ul></div>
                  <div className="p-6 rounded-2xl bg-rose-50/50 border border-rose-200"><h4 className="font-bold text-rose-800 uppercase text-xs mb-4 flex items-center gap-2 tracking-widest"><div className="w-2 h-2 rounded-full bg-rose-500"></div>Cons</h4><ul className="space-y-3">{selectedMatch.cons.map((con, i) => (<li key={i} className="text-sm text-rose-900 font-medium flex items-start gap-3"><svg className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>{con}</li>))}</ul></div>
                </div>
                <div><h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Reasoning Engine Log</h4><div className="p-8 bg-slate-50 rounded-2xl border border-slate-200"><p className="text-slate-700 italic text-lg leading-relaxed">{selectedMatch.reasoning}</p></div></div>
                
                {selectedMatch.auditLog && selectedMatch.auditLog.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Decision Audit Trail</h4>
                    <div className="rounded-2xl border border-slate-200 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="p-3 text-left font-semibold text-slate-600">Factor</th>
                                    <th className="p-3 text-left font-semibold text-slate-600">Evidence</th>
                                    <th className="p-3 text-right font-semibold text-slate-600">Impact</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedMatch.auditLog.map((log, i) => (
                                    <tr key={i} className="border-t border-slate-100">
                                        <td className="p-3 font-medium text-slate-800">{log.node}</td>
                                        <td className="p-3 text-slate-500">{log.evidence}</td>
                                        <td className={`p-3 text-right font-bold ${log.impact.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>{log.impact}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-6 border-t border-slate-100"><span className="text-sm font-bold text-slate-400 uppercase tracking-tighter">Human Auditor Feedback:</span><div className="flex gap-4"><button onClick={() => setFeedback(prev => ({...prev, [selectedMatch.candidateId]: 'reject'}))} className={`px-6 py-2 rounded-xl border-2 font-bold transition-all ${feedback[selectedMatch.candidateId] === 'reject' ? 'bg-rose-500 border-rose-500 text-white shadow-lg' : 'border-slate-200 text-slate-400 hover:border-rose-300 hover:text-rose-500'}`}>Reject</button><button onClick={() => setFeedback(prev => ({...prev, [selectedMatch.candidateId]: 'approve'}))} className={`px-6 py-2 rounded-xl border-2 font-bold transition-all ${feedback[selectedMatch.candidateId] === 'approve' ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg' : 'border-slate-200 text-slate-400 hover:border-emerald-300 hover:text-emerald-500'}`}>Approve</button></div></div>
              </div>
            </div>
          ) : <div className="h-full flex flex-col items-center justify-center p-12 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-slate-400"><svg className="w-20 h-20 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg><p className="font-bold text-lg">Select a candidate for deep alignment analysis</p></div>}
        </div>
      </div>
    </div>
  );
};

export default ResultView;