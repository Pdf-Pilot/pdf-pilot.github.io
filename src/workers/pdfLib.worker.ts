import type { WorkerJobRequest } from './types';
import { handleOrganizeAction } from './handlers/organizeHandlers';

function postProgress(jobId: string, progress: number, message?: string) {
  self.postMessage({ type: 'progress', jobId, progress, message });
}

function isOom(err: unknown): boolean {
  const text = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  return /out of memory|allocation|cannot enlarge memory/i.test(text);
}

self.onmessage = async (event: MessageEvent<WorkerJobRequest<any>>) => {
  const { jobId, action, payload } = event.data;

  try {
    const { result, transfer } = await handleOrganizeAction(
      action,
      payload,
      (p, msg) => postProgress(jobId, p, msg)
    );
    postProgress(jobId, 100, 'Complete');
    (self as unknown as Worker).postMessage(
      { type: 'result', jobId, result },
      transfer
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : String(err || 'Worker error');
    self.postMessage({
      type: 'error',
      jobId,
      message,
      isOom: isOom(err),
    });
  }
};
