import { useState, useEffect, useCallback, useRef } from 'react';
import { Job, JobStatus, CreateJobParams, JobLog } from '../types';
import { analyzeUrlWithGemini } from '../services/geminiService';

/**
 * This hook simulates the "Backend" of the application.
 * It manages an in-memory "Postgres" (state) and a "BullMQ" worker (useEffect).
 */
export const useVirtualBackend = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const processingRef = useRef<Set<string>>(new Set());

  // Simulates: POST /api/submit
  const createJob = useCallback((params: CreateJobParams) => {
    const newJob: Job = {
      id: Math.random().toString(36).substring(2, 9),
      url: params.url,
      question: params.question,
      status: JobStatus.QUEUED,
      createdAt: Date.now(),
      logs: [{ timestamp: new Date().toISOString(), message: "Job accepted. Added to queue (BullMQ)." }],
    };
    setJobs(prev => [newJob, ...prev]);
  }, []);

  // Helper to append logs simulating server-side events
  const addLog = (jobId: string, message: string) => {
    setJobs(prevJobs => prevJobs.map(job => {
      if (job.id === jobId) {
        return {
          ...job,
          logs: [...job.logs, { timestamp: new Date().toISOString(), message }]
        };
      }
      return job;
    }));
  };

  const updateStatus = (jobId: string, status: JobStatus, result?: string, sources?: any[]) => {
    setJobs(prevJobs => prevJobs.map(job => {
      if (job.id === jobId) {
        return {
          ...job,
          status,
          result,
          sources,
          completedAt: status === JobStatus.COMPLETED || status === JobStatus.FAILED ? Date.now() : undefined
        };
      }
      return job;
    }));
  };

  // Simulates: BullMQ Worker Process
  useEffect(() => {
    const processQueue = async () => {
      // Find a job that is queued and not currently being processed by our "worker"
      const jobToProcess = jobs.find(j => j.status === JobStatus.QUEUED && !processingRef.current.has(j.id));

      if (jobToProcess) {
        const jobId = jobToProcess.id;
        processingRef.current.add(jobId);

        try {
          // 1. Queue Delay Simulation
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // 2. Start Scraping (Simulated Playwright launch)
          updateStatus(jobId, JobStatus.SCRAPING);
          addLog(jobId, "Worker picked up job.");
          addLog(jobId, "Initializing headless browser (simulated)...");
          await new Promise(resolve => setTimeout(resolve, 1000));
          addLog(jobId, `Navigating to ${jobToProcess.url}...`);
          
          // 3. Analyzing (Calling Gemini)
          updateStatus(jobId, JobStatus.ANALYZING);
          addLog(jobId, "Content extracted. Sending to AI Model...");
          
          const { answer, sources } = await analyzeUrlWithGemini(jobToProcess.url, jobToProcess.question);
          
          // 4. Completion
          addLog(jobId, "AI analysis complete. Saving to database.");
          updateStatus(jobId, JobStatus.COMPLETED, answer, sources);

        } catch (error: any) {
          console.error(error);
          addLog(jobId, `Error: ${error.message || 'Unknown error'}`);
          updateStatus(jobId, JobStatus.FAILED, undefined);
        } finally {
          processingRef.current.delete(jobId);
        }
      }
    };

    const interval = setInterval(processQueue, 1000); // Poll queue every second
    return () => clearInterval(interval);
  }, [jobs]);

  return {
    jobs,
    createJob
  };
};