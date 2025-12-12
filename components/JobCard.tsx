import React, { useEffect, useRef, useState } from 'react';
import { Job, JobStatus, JobLog } from '../types';
import { TerminalIcon, CheckCircleIcon, ClockIcon, CpuIcon, BrainIcon, LinkIcon } from './Icons';

interface JobCardProps {
  job: Job;
}

const StatusBadge: React.FC<{ status: JobStatus }> = ({ status }) => {
  switch (status) {
    case JobStatus.QUEUED:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-700 text-gray-300"><ClockIcon /><span className="ml-1">Queued</span></span>;
    case JobStatus.SCRAPING:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-900/50 text-blue-200 animate-pulse"><CpuIcon /><span className="ml-1">Scraping</span></span>;
    case JobStatus.ANALYZING:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-900/50 text-purple-200 animate-pulse"><BrainIcon /><span className="ml-1">AI Processing</span></span>;
    case JobStatus.COMPLETED:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-900/50 text-emerald-200"><CheckCircleIcon /><span className="ml-1">Completed</span></span>;
    case JobStatus.FAILED:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-900/50 text-red-200">Failed</span>;
    default:
      return null;
  }
};

const LogViewer: React.FC<{ logs: JobLog[], status: JobStatus }> = ({ logs, status }) => {
  const endRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  if (status === JobStatus.COMPLETED) return null;

  return (
    <div className="mt-4 bg-black/50 rounded-lg p-3 font-mono text-xs text-green-400 h-32 overflow-y-auto scrollbar-hide border border-gray-800">
        <div className="flex items-center mb-2 text-gray-500 border-b border-gray-800 pb-1">
            <TerminalIcon />
            <span className="ml-2">Live Worker Logs</span>
        </div>
      {logs.map((log, i) => (
        <div key={i} className="mb-1 opacity-90">
          <span className="text-gray-600">[{log.timestamp.split('T')[1].split('.')[0]}]</span> {log.message}
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
};

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-5 mb-4 shadow-lg transition-all hover:border-gray-600">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-gray-400 text-xs font-mono">#{job.id}</span>
            <StatusBadge status={job.status} />
          </div>
          <h3 className="text-lg font-semibold text-white mb-1 truncate pr-4">{job.question}</h3>
          <a href={job.url} target="_blank" rel="noreferrer" className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1 truncate w-fit">
            <LinkIcon /> {job.url}
          </a>
        </div>
        <div className="text-right text-xs text-gray-500">
           {new Date(job.createdAt).toLocaleTimeString()}
        </div>
      </div>

      <LogViewer logs={job.logs} status={job.status} />

      {job.status === JobStatus.COMPLETED && job.result && (
        <div className="mt-4 bg-gray-900/50 rounded-lg p-4 border border-gray-700/50">
          <h4 className="text-sm font-medium text-purple-300 mb-2 flex items-center gap-2">
            <BrainIcon /> AI Analysis Result
          </h4>
          <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">{job.result}</p>
          
          {job.sources && job.sources.length > 0 && (
             <div className="mt-3 pt-3 border-t border-gray-800">
                 <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Sources Found</p>
                 <ul className="space-y-1">
                     {job.sources.map((s, idx) => (
                         <li key={idx}>
                             <a href={s.uri} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline flex items-center gap-1">
                                 <span className="truncate max-w-[300px]">{s.title}</span>
                             </a>
                         </li>
                     ))}
                 </ul>
             </div>
          )}
        </div>
      )}
    </div>
  );
};