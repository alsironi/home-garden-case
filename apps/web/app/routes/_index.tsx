import { listGardens } from "../../src/api/garden-api";
import { useGardenRequest } from "../../src/api/use-garden-request";
import { useEffect,useState } from "react";

// First load the garden list, then load the plants for the selected garden, calculate used and remaining surface area.
export default function Index(){
  // Stores the selected garden.
  const [selectedId, setSelectedId] = useState<number | null>(null);
  // Creates the request state for the garden list.
  const gardensRequest = useGardenRequest(listGardens);

  // Loads the garden list when the execute function is available.
  useEffect(() => {
    void gardensRequest.execute();
  }, [gardensRequest.execute]);

  // Uses an empty list untill the garden request returns data.
  const gardens = gardensRequest.data ?? [];

  // Renders the gardens page and its request states.
  return (
    <main>
      <h1>Gardens</h1>
      {/* Tells the user the current request status for the garden list */}
      {gardensRequest.status === 'loading' && <p>Loading...</p>}
      {/* Shows a retryable failure message with a retry button */}
      {gardensRequest.failure?.kind === 'retryable' && (
        <p>
         {gardensRequest.failure.message}
         <button type="button" onClick={() => void gardensRequest.execute()}>
          Retry
          </button> 
        </p>
      )}
      {/* Shows a non-retryable failure message */}
      {gardensRequest.failure?.kind === 'rejected' && (
        <p>{gardensRequest.failure.message}</p>
      )}
      {/* Shows the list of available gardens and a button to select each garden */}
      <ul>
        {gardens.map((garden) => (
          <li key={garden.gardenId}>
            <button type="button" onClick={() => setSelectedId(garden.gardenId)}>
              {garden.gardenName}
              {garden.locationDescription ? `, ${garden.locationDescription}` : ''}
              {`(${garden.totalSurfaceArea} m²)`}
              </button>
          </li>
        ))}
      </ul>
    </main>
  )

}
