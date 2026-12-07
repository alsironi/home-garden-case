// form request for garden API
import { useCallback, useState } from 'react';

// hook for managing garden request state
export type GardenRequestStatus = 'idle' | 'loading' | 'ready' | 'error';

export function useGardenRequest<T>(run: () => Promise<T>) {
  // Manage state of asynchronous garden request
  const [status, setStatus] = useState<GardenRequestStatus>('idle'); // Start first before any request to show the current status of the garden
  const [data, setData] = useState<T | null>(null); // store for the latest response
  const [failure, setFailure] = useState<Error | null>(null); // store the latest failure error

  const execute = useCallback(async () => {
    // Starts the request
    setStatus('loading'); // Show the request as active
    setFailure(null); // clear the failure from previous request attemp

    const next = await run(); //execute the request
    setData(next); // save the succesful response
    setStatus('ready'); // mark the request as successfully completed
  }, [run]);

  return { status, data, failure, execute };
}
