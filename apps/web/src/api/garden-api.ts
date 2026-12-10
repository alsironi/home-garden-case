//frontend´s garden API: operations to manage gardens and plants
import { Garden, NewGarden, Plant, NewPlant } from '../domain/garden';
import { writeCache, invalidate, readCache, clearCache, shareInFlight } from './response-cache';

// Intentional failures 500 errors - messages for the user to understand what happened
export type ApiFailure =
  | { kind: 'retryable'; message: string }
  | { kind: 'rejected'; message: string };

async function send<T>(path: string, init?: RequestInit): Promise<T> {
  // Perform the fetch request
  const response = await fetch(path, {
    ...init,
    // Send JSON
    headers: {
      // Only declare JSON when there is a body to send. Fastify rejects an empty body with Content-Type set that claims JSON.
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers || {}),
    },
  });

  //Return a response for succesfull requests
  if (response.ok) {
    // Delete answers 204 with no body. Parsing JSON would fail, so return undefined.
    if (response.status === 204) {
      return undefined as T;
    }
    return response.json() as Promise<T>;
  }

  //Reads the API
  const body = (await response.json().catch(() => null)) as {
    details?: string[];
  } | null;
  // in case the server dont provide with a clear message
  const message = body?.details?.[0] ?? 'Request failed';

  //500 error is retryable the others error not
  const failure: ApiFailure =
    response.status === 500 ? { kind: 'retryable', message } : { kind: 'rejected', message };
  // Reject with a typed failure
  throw failure;
}

// Wrapper around send() to provide a consistent request interface for the API. Reads go through the cache when possible.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // Only GET is cached. A missing method means GET in fetch.
  const isRead = (init?.method ?? 'GET') === 'GET';
  if (!isRead) {
    const value = await send<T>(path, init);
    // Any write may change a list or a plant's square meters, so drop both read families.
    // send() throws on a failed write, so this only runs after a success.
    invalidate('/gardens');
    invalidate('/plants');
    return value;
  }
  const hit = readCache<T>(path);
  if (hit !== undefined) {
    return hit; // no network, no 200-2000 ms wait
  }
  // Only successful responses are stored. A 500 throws and leaves nothing behind.
  return shareInFlight(path, async () => {
    const value = await send<T>(path, init);
    writeCache(path, value);
    return value;
  });
}

// Narrows what a catch block receives to the failures request() throws.
export function isApiFailure(error: unknown): error is ApiFailure {
    // Rejects non string kind objects.
    return (
      typeof error === 'object' &&
      error !== null &&
      'kind' in error &&
      // Return only the kinds supported by the API failure.
      (error.kind === 'retryable' || error.kind === 'rejected')
    );
  }

// The 4 fetches the business logic needs

//List all the gardens
export function listGardens(): Promise<Garden[]> {
  return request<Garden[]>('/gardens');
}

//get garden by id
export function getGarden(gardenId: number): Promise<Garden> {
  return request<Garden>(`/gardens/${gardenId}`);
}

// Creates the container. Plants cannot exists without a gardenID.
export function createGarden(body: NewGarden) {
  return request<Garden>('/gardens', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// Edit a garden fields as the screen allows.
export function updateGarden(gardenId: number, body: NewGarden) {
  return request<Garden>(`/gardens/${gardenId}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

// Remove a garden by ID
export function deleteGarden(gardenId: number) {
  return request<void>(`/gardens/${gardenId}`, {
    method: 'DELETE',
  });
}

//list all plants of an specific garden
export function listPlants(gardenId: number): Promise<Plant[]> {
  return request<Plant[]>(`/plants/garden/${gardenId}`);
}

// Create a new plant
export function createPlant(body: NewPlant) {
  return request<Plant>('/plants', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// Edit a plant by ID
export function updatePlant(plantId: number, body: NewPlant) {
  return request<Plant>(`/plants/${plantId}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

// Remove a plant by ID
export function deletePlant(plantId: number) {
  return request<void>(`/plants/${plantId}`, {
    method: 'DELETE',
  });
}
