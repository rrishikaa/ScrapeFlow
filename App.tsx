import React, { useState } from 'react';
import { useVirtualBackend } from './hooks/useVirtualBackend';
import { JobCard } from './components/JobCard';
import { JobStatus } from './types';

const App = () => {
  const { jobs, createJob } = useVirtualBackend();
  const [url, setUrl] = useState('');
  const [question, setQuestion] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !question) return;

    setIsSubmitting(true);
    // Simulate network request delay
    setTimeout(() => {
        createJob({ url, question });
        setQuestion('');
        setUrl('');
        setIsSubmitting(false);
    }, 300);
  };

  // Stats
  const completedCount = jobs.filter(j => j.status === JobStatus.COMPLETED).length;
  const activeCount = jobs.filter(j => [JobStatus.QUEUED, JobStatus.SCRAPING, JobStatus.ANALYZING].includes(j.status)).length;

  return (
    <div className="min-h-screen bg-slate-950 text-gray-100 font-sans selection:bg-purple-500/30">
      
      {/* Header */}
      <header className="border-b border-gray-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/20">
              SF
            </div>
            <h1 className="font-bold text-xl tracking-tight">ScrapeFlow AI</h1>
          </div>
          <div className="flex gap-4 text-xs font-mono text-gray-500">
             <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Postgres</span>
             <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> BullMQ</span>
             <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Playwright</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Architecture Note */}
        <div className="mb-8 p-4 bg-blue-900/20 border border-blue-800/50 rounded-lg text-sm text-blue-200/80">
            <strong>Architecture Simulation:</strong> This app simulates a full-stack flow. 
            Submitting a job pushes to a virtual <strong>BullMQ</strong> queue. 
            A background worker simulates <strong>Playwright</strong> scraping, then pipes content to <strong>Gemini 2.5 Flash</strong> (with Grounding) for analysis.
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input Form */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 border border-gray-800 rounded-2xl p-6 shadow-xl sticky top-24">
              <h2 className="text-lg font-semibold text-white mb-4">New Extraction Job</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="url" className="block text-sm font-medium text-gray-400 mb-1">Target Website URL</label>
                  <input
                    type="url"
                    id="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="question" className="block text-sm font-medium text-gray-400 mb-1">Question to Answer</label>
                  <textarea
                    id="question"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g., What is the pricing model?"
                    rows={3}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all resize-none"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || !url || !question}
                  className={`w-full py-3 rounded-lg font-medium text-white shadow-lg shadow-purple-900/20 transition-all transform active:scale-95 flex justify-center items-center gap-2
                    ${isSubmitting || !url || !question ? 'bg-gray-800 cursor-not-allowed text-gray-500' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500'}`}
                >
                  {isSubmitting ? 'Queueing...' : 'Submit to Queue'}
                </button>
              </form>
              
              {/* Mini Stats */}
              <div className="mt-6 pt-6 border-t border-gray-800 grid grid-cols-2 gap-4">
                  <div className="text-center">
                      <div className="text-2xl font-bold text-white">{activeCount}</div>
                      <div className="text-xs text-gray-500 uppercase tracking-wide">Active Jobs</div>
                  </div>
                  <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-400">{completedCount}</div>
                      <div className="text-xs text-gray-500 uppercase tracking-wide">Completed</div>
                  </div>
              </div>
            </div>
          </div>

          {/* Right Column: Job List */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Job Queue</h2>
                <span className="text-xs text-gray-500 font-mono">polling interval: 1s</span>
            </div>

            {jobs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-gray-800 rounded-2xl bg-gray-900/30">
                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4 text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-gray-400 font-medium">No jobs in queue</p>
                    <p className="text-gray-600 text-sm mt-1">Submit a URL to start the worker process</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {jobs.map(job => (
                        <JobCard key={job.id} job={job} />
                    ))}
                </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;