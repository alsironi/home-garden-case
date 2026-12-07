//frontend´s garden API: operations to manage gardens and plants
import { Garden, Plant, NewPlant } from '../domain/garden';

// Intentional failures 500 errors - messages for the user to understand what happened
export type ApiFailure = { kind: 'retry'; message: string } | { kind: 'rejected'; message: string };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // Perform the fetch request
  const response = await fetch(path, {
    ...init,
    // Send JSON
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  //Return a response for succesfull requests
  if (response.ok) {
    return response.json() as Promise<T>;
  }

  //500 error is retryable
  const failure: ApiFailure = { kind: 'rejected', message: `Request failed` };
  throw failure;
}
