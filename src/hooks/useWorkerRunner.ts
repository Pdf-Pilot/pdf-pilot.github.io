import { useCallback, useRef, useState } from 'react';
import { useI18n } from '../i18n';
import { formatFriendlyError } from '../utils/fileMemory';
import type { JobHandle } from '../workers/types';

export function useWorkerRunner<TResult>() {
  const { t } = useI18n();
  const [progress, setProgress] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TResult | null>(null);
  const activeJobRef = useRef<JobHandle<TResult> | null>(null);

  const run = useCallback(
    async (
      createHandle: (
        onProgress: (p: number, msg?: string) => void
      ) => JobHandle<TResult>
    ): Promise<TResult | null> => {
      setError(null);
      setResult(null);
      setProgress(5);
      setStatusMsg(t.processing);

      try {
        const handle = createHandle((p, msg) => {
          setProgress(p);
          if (msg) setStatusMsg(msg);
        });
        activeJobRef.current = handle;
        const output = await handle.promise;
        setResult(output);
        return output;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          setError(t.cancelled);
        } else {
          setError(formatFriendlyError(err, t.oomError));
        }
        return null;
      } finally {
        activeJobRef.current = null;
        setProgress(null);
      }
    },
    [t.cancelled, t.oomError, t.processing]
  );

  const runAsync = useCallback(
    async (
      fn: (onProgress: (p: number, msg?: string) => void) => Promise<TResult>
    ): Promise<TResult | null> => {
      setError(null);
      setResult(null);
      setProgress(5);
      setStatusMsg(t.processing);
      try {
        const output = await fn((p, msg) => {
          setProgress(p);
          if (msg) setStatusMsg(msg);
        });
        setResult(output);
        return output;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          setError(t.cancelled);
        } else {
          setError(formatFriendlyError(err, t.oomError));
        }
        return null;
      } finally {
        setProgress(null);
      }
    },
    [t.cancelled, t.oomError, t.processing]
  );

  const cancel = useCallback(() => {
    activeJobRef.current?.cancel();
  }, []);

  const clearOutput = useCallback(() => {
    setError(null);
    setResult(null);
  }, []);

  return {
    progress,
    statusMsg,
    error,
    setError,
    result,
    setResult,
    run,
    runAsync,
    cancel,
    clearOutput,
  };
}
