import React from 'react';
import { JobPosition } from '../types';

interface JobListViewProps {
  jobs: JobPosition[];
}

const JobListView: React.FC<JobListViewProps> = ({ jobs }) => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Open Job Positions</h2>
      
      {jobs.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border-2 border-dashed border-slate-200 text-center text-slate-400">
          No job positions parsed yet. Upload files to begin.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 leading-tight">{job.title}</h3>
                  <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase mt-1 inline-block">
                    Min. {job.min_experience_years} Years Exp
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Required Competencies</span>
                  <div className="flex flex-wrap gap-2">
                    {job.required_skills?.map((skill, sIdx) => (
                      <span key={sIdx} className="px-2 py-1 border border-slate-200 text-slate-600 rounded text-xs font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                  <div className={`w-3 h-3 rounded-full ${job.needs_management ? 'bg-amber-400' : 'bg-slate-300'}`}></div>
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-tighter">
                    {job.needs_management ? 'Management Required' : 'Individual Contributor'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobListView;