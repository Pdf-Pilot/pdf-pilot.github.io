export interface WorkerJobRequest<TPayload = unknown> {
  jobId: string;
  action: string;
  payload: TPayload;
}

export interface WorkerProgressMessage {
  type: 'progress';
  jobId: string;
  progress: number;
  message?: string;
}

export interface WorkerSuccessMessage<TResult = unknown> {
  type: 'result';
  jobId: string;
  result: TResult;
}

export interface WorkerErrorMessage {
  type: 'error';
  jobId: string;
  message: string;
  isOom?: boolean;
}

export type WorkerResponseMessage<TResult = unknown> =
  | WorkerProgressMessage
  | WorkerSuccessMessage<TResult>
  | WorkerErrorMessage;

export interface JobHandle<TResult> {
  jobId: string;
  promise: Promise<TResult>;
  cancel: () => void;
}
