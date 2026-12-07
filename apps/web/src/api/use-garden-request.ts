import { useCallback, useState } from 'react';
import type { ApiFailure } from './garden-api';

// Rerepsent every state supported by the garden request hook.
export type GardenRequestStatus = 'idle' | 'loading' | 'ready' | 'error';

// Manage the state of the asynchronous garden request.
export function useGardenRequest<T>(run: () => Promise<T>) {
  const [status, setStatus] = useState<GardenRequestStatus>('idle'); // Start first before any request to show the current status of the garden
  const [data, setData] = useState<T | null>(null); // Stores for the latest response.
  const [failure, setFailure] = useState<ApiFailure | null>(null); // Stores the latest failure error.

  // Starts the request and update state for success/failure
  const execute = useCallback(async () => {
    setStatus('loading'); // Shows the request as active.
    setFailure(null); // Clears the failure from previous request attemp.
    // Handles success and failure paths.
    try {
      // Await and stores the succesful response.
      const next = await run();
      setData(next);
      setStatus('ready'); // Marks the request as successfully completed.
    } catch (error) {
      setFailure(
        isApiFailure(error)
          ? error
          : { kind: 'retryable', message: 'An error occurred, please retry.' },
      ); // Saves the failure error.
      setStatus('error'); // Mark the request as failed.
    }
    // const next = await run(); //execute the request
    // setData(next); // save the succesful response
    // setStatus('ready'); // mark the request as successfully completed
  }, [run]);

  // Thrown values to the expeted API failures.
  function isApiFailure(error: unknown): error is ApiFailure {
    // Rejects non string kind objects.
    if (
      typeof error !== 'object' ||
      error === null ||
      !('kind' in error) ||
      typeof error.kind !== 'string'
    ) {
      return false;
    }
    // Return only the kinds supported by the API failure.
    const kind = error.kind;
    return kind === 'retryable' || kind === 'rejected';
  }

  // Expose request state and the function that starts the request.
  return { status, data, failure, execute };
}
