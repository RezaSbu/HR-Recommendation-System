import React, { useState } from 'react';

interface DataUploaderProps {
  onDataLoad: (data: { resumes: any[]; jobs: any[] }) => void;
  onRawLoad: (texts: string[]) => void;
}

const DataUploader: React.FC<DataUploaderProps> = ({ onDataLoad, onRawLoad }) => {
  const [loading, setLoading] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setLoading(true);
    const texts: { name: string, content: string }[] = [];
    
    for (const file of files) {
      const content = await file.text();
      texts.push({ name: file.name, content });
    }

    try {
        // Simple heuristic: if any file looks like our structured JSON output, we can skip Stages 1-3.
      if (files.some(f => f.name.endsWith('.json'))) {
        let allResumes: any[] = [];
        let allJobs: any[] = [];
        let rawTexts: string[] = [];

        for(const file of texts) {
            try {
                const parsed = JSON.parse(file.content);
                // Check for keys to distinguish between resume/job arrays or the combined object
                if (Array.isArray(parsed) && parsed.length > 0) {
                    if (parsed[0].skills) allResumes = [...allResumes, ...parsed];
                    else if (parsed[0].required_skills) allJobs = [...allJobs, ...parsed];
                } else if (parsed.resumes && parsed.jobs) {
                    allResumes = [...allResumes, ...parsed.resumes];
                    allJobs = [...allJobs, ...parsed.jobs];
                } else {
                    rawTexts.push(file.content);
                }
            } catch {
                rawTexts.push(file.content);
            }
        }
        
        if (allResumes.length > 0 || allJobs.length > 0) {
            onDataLoad({ resumes: allResumes, jobs: allJobs });
        }
        if (rawTexts.length > 0) {
            onRawLoad(rawTexts);
        }

      } else {
        // Treat all as raw segments
        onRawLoad(texts.map(t => t.content));
      }
    } catch (e) {
      onRawLoad(texts.map(t => t.content));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-10 rounded-3xl shadow-xl border border-slate-200 animate-in zoom-in-95 duration-500">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold text-slate-800">Intelligence Gateway</h2>
        <p className="text-slate-500 max-w-lg mx-auto mt-3 text-lg">
          Upload any combination of Resumes, Job Descriptions, or pre-structured JSON.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center p-12 border-4 border-dashed border-slate-200 rounded-2xl hover:border-indigo-300 transition-all bg-slate-50 group">
        <div className="mb-6 p-4 bg-white rounded-2xl shadow-sm group-hover:scale-110 transition-transform">
          <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        
        <label className="cursor-pointer">
          <span className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 block">
            {loading ? 'Processing Files...' : 'Select Files to Process'}
          </span>
          <input 
            type="file" 
            multiple 
            accept=".json,.txt,.md"
            onChange={handleFiles}
            className="hidden"
            disabled={loading}
          />
        </label>
        
        <p className="mt-6 text-slate-400 font-medium">
          Supports .txt, .md, and .json files
        </p>
      </div>
    </div>
  );
};

export default DataUploader;