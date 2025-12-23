import React from 'react';
import { Candidate } from '../types';

interface CandidateListViewProps {
  candidates: Candidate[];
}

const CandidateListView: React.FC<CandidateListViewProps> = ({ candidates }) => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Candidate Database</h2>
      
      {candidates.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border-2 border-dashed border-slate-200 text-center text-slate-400">
          No candidates parsed yet. Upload files to begin.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {candidates.map((candidate) => (
            <div key={candidate.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xl shrink-0">
                  {candidate.name?.charAt(0) || '?'}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{candidate.name}</h3>
                  <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">
                    {candidate.experience_years} Years Experience
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Core Skills</span>
                  <div className="flex flex-wrap gap-2">
                    {candidate.skills?.map((skill, sIdx) => (
                      <span key={sIdx} className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                
                {candidate.management_experience_years !== undefined && candidate.management_experience_years > 0 && (
                  <div className="pt-4 border-t border-slate-100">
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block mb-1">Management Capacity</span>
                    <p className="text-sm text-slate-700 font-semibold">{candidate.management_experience_years} Years Leadership Experience</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CandidateListView;