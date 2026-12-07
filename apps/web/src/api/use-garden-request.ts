// form request for garden API
import { useState } from 'react';

// hook for managing garden request state
export type GardenRequestStatus = 'idle' | 'loading' | 'success' | 'error';

export function useGardenRequest<T>() {
  // state for the garden request status
  const [status, setStatus] = useState<GardenRequestStatus>('idle');
  // state for the garden request data
  const [data, setData] = useState<T | null>(null);
  // state for the garden request failure
  const [failure, setFailure] = useState<Error | null>(null);

  return { status, setStatus, data, setData, failure, setFailure };
}
