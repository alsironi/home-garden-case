import { useCallback, useState } from 'react';
import { isApiFailure, type ApiFailure } from './garden-api';

// Rerepsent every state supported by the garden request hook.
export type GardenRequestStatus = 'idle' | 'loading' | 'ready' | 'error';

// Manage the state of the asynchronous garden request. Hooks into the request lifecycle and provides status, data, and failure information.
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
  }, [run]);

  // Expose request state and the function that starts the request.
  return { status, data, failure, execute };
}
