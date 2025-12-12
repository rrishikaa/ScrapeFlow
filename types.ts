export enum JobStatus {
  QUEUED = 'QUEUED',
  SCRAPING = 'SCRAPING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface JobLog {
  timestamp: string;
  message: string;
}

export interface Job {
  id: string;
  url: string;
  question: string;
  status: JobStatus;
  result?: string;
  createdAt: number;
  completedAt?: number;
  logs: JobLog[];
  sources?: Array<{ title: string; uri: string }>;
}

export interface CreateJobParams {
  url: string;
  question: string;
}