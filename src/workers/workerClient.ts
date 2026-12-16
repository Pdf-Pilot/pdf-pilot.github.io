import type { JobHandle, WorkerResponseMessage } from './types';

let jobCounter = 0;

export function createJobId(prefix = 'job'): string {
  jobCounter += 1;
  return `${prefix}-${Date.now()}-${jobCounter}`;
}

export interface RunWorkerOptions {
  workerFactory: () => Worker;
  action: string;
  payload: unknown;
  transfer?: Transferable[];
  onProgress?: (progress: number, message?: string) => void;
}

/**
 * Runs a single typed job on a dedicated Web Worker instance so cancellation
 * immediately terminates the worker and frees all worker memory.
 */
export function runWorkerJob<TResult>(
  options: RunWorkerOptions
): JobHandle<TResult> {
  const jobId = createJobId(options.action);
  let worker: Worker | null = null;
  let settled = false;
  let rejectFn: ((err: Error) => void) | null = null;

  const cleanup = () => {
    if (worker) {
      worker.terminate();
      worker = null;
    }
  };

  const promise = new Promise<TResult>((resolve, reject) => {
    rejectFn = reject;
    try {
      worker = options.workerFactory();
    } catch (err) {
      reject(err instanceof Error ? err : new Error(String(err)));
      return;
    }

    worker.onmessage = (event: MessageEvent<WorkerResponseMessage<TResult>>) => {
      const msg = event.data;
      if (!msg || msg.jobId !== jobId) return;

      if (msg.type === 'progress') {
        options.onProgress?.(msg.progress, msg.message);
        return;
      }

      if (msg.type === 'result') {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(msg.result);
        return;
      }

      if (msg.type === 'error') {
        if (settled) return;
        settled = true;
        cleanup();
        const err = new Error(msg.message || 'Worker processing failed.');
        if (msg.isOom) err.name = 'OutOfMemoryError';
        reject(err);
      }
    };

    worker.onerror = (event) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(event.message || 'Web Worker crashed unexpectedly.'));
    };

    worker.postMessage(
      {
        jobId,
        action: options.action,
        payload: options.payload,
      },
      options.transfer ?? []
    );
  });

  const cancel = () => {
    if (settled) return;
    settled = true;
    cleanup();
    const err = new Error('Cancelled by user.');
    err.name = 'AbortError';
    rejectFn?.(err);
  };

  return { jobId, promise, cancel };
}

export function runPdfLibJob<TResult>(
  action: string,
  payload: unknown,
  options: {
    transfer?: Transferable[];
    onProgress?: (progress: number, message?: string) => void;
  } = {}
): JobHandle<TResult> {
  return runWorkerJob<TResult>({
    workerFactory: () =>
      new Worker(new URL('./pdfLib.worker.ts', import.meta.url), {
        type: 'module',
      }),
    action,
    payload,
    transfer: options.transfer,
    onProgress: options.onProgress,
  });
}
