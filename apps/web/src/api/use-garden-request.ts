// form request for garden API
import { useCallback, useState } from 'react';
import type { ApiFailure } from './garden-api';

// hook for managing garden request state
export type GardenRequestStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useGardenRequest<T>(run: () => Promise<T>) {
  // Manage state of asynchronous garden request
  const [status, setStatus] = useState<GardenRequestStatus>('idle'); // Start first before any request to show the current status of the garden
  const [data, setData] = useState<T | null>(null); // store for the latest response
  const [failure, setFailure] = useState<ApiFailure | null>(null); // store the latest failure error

  const execute = useCallback(async () => {
    // Starts the request
    setStatus('loading'); // Show the request as active
    setFailure(null); // clear the failure from previous request attemp
    // Handle sucess and failure paths
    try {
      setData(await run()); // save the succesful response
      setStatus('ready'); // mark the request as successfully completed
    } catch (error) {
      setFailure(
        isApiFailure(error)
          ? error
          : { kind: 'retryable', message: 'An error occurred, please retry.' },
      ); // save the failure error
      setStatus('error'); // mark the request as failed
    }
    // const next = await run(); //execute the request
    // setData(next); // save the succesful response
    // setStatus('ready'); // mark the request as successfully completed
  }, [run]);

  // Thrown values to the expeted API failures
  function isApiFailure(error: unknown): error is ApiFailure {
    // Reject non string kind objects
    if (
      typeof error !== 'object' ||
      error === null ||
      !('kind' in error) ||
      typeof error.kind !== 'string'
    ) {
      return false;
    }
    // Return only the kinds supported by the API failure
    const kind = error.kind;
    return kind === 'retryable' || kind === 'rejected';
  }

  // Expose request state and the function that starts the request
  return { status, data, failure, execute };
}
