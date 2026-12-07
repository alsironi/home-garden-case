import { useCallback, useEffect, useState } from "react";
import { getGarden, listGardens, listPlants } from "../../src/api/garden-api";
import { useGardenRequest } from "../../src/api/use-garden-request";
import { fits, freeSurface, shortfall, usedSurface } from "../../src/domain/garden-capacity";
import { PlantType } from "../../src/domain/garden";

const plantTypes = [`vegetable`, `fruit`, `flower`];

// 
const emptyDraft = {
  plantName: '',
  species: '',
  plantType: '' as PlantType,
  plantingDate: '',
  surfaceAreaRequired: '',
  idealHumidity: '',
};

// First load the garden list, then load the plants for the selected garden, calculate used and remaining surface area.
export default function Index(){
  // Stores the selected garden.
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Stores the draft for the plant being added or edited.
  const [draft, setDraft] = useState(emptyDraft);

  // Stores a validation message when the requested plant does not fit.
  const [blockMessage, setBlockMessage] = useState<string | null>(null);

  // Creates the request state for the garden list.
  const gardensRequest = useGardenRequest(listGardens);

  // Loads the garden list when the execute function is available.
  useEffect(() => {
    void gardensRequest.execute();
  }, [gardensRequest.execute]);

  // Loads the selected garden and its plants when a garden is selected.
  const loadDetail = useCallback(() => {
    if(selectedId === null) {
      return Promise.resolve(null);
    }
    return Promise.all([
      // Here you would add the promises to load the selected garden and its plants.
      getGarden(selectedId), listPlants(selectedId)
    ]);
  },
  [selectedId]);

  // Creates the request for the selected garden and its plants.
  const detailRequest = useGardenRequest(loadDetail);

  // Reloads the detail request whenever the selected garden changes.
  useEffect(() => {
    if(selectedId === null) {
      return;
    }
    void detailRequest.execute();
  }, [detailRequest.execute, selectedId]);

  // Uses an empty list while the garden request has no data.
  const gardens = gardensRequest.data ?? [];

  // Reads the garden and plant details from the detail request data.
  const garden = detailRequest.data?.[0];
  const plants = detailRequest.data?.[1] ?? [];

  //
  function onSubmit() {
    // Here you would add the logic to handle the submission of the plant draft.
  }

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
      {/* Renders the details of the selected garden and its plants only after the user has selected a garden */}
      {selectedId !== null && (
        <section>
          <h2>{garden?.gardenName ?? 'Garden Details'}</h2>
          {/* Shows loading state for the garden details */}
          {detailRequest.status === 'loading' && <p>Loading...</p>}
          {/* Allows the user to retry fetching garden details if the request failed */}
          {detailRequest.failure?.kind === 'retryable' && (
            <p>
              {detailRequest.failure.message}
              <button type="button" onClick={() => void detailRequest.execute()}>
                Retry
              </button>
            </p>
          )}
          {/* Shows non-retryable failure message for the garden details */}
          {detailRequest.failure?.kind === 'rejected' && (
            <p>{detailRequest.failure.message}</p>
          )}
          {/* Calculates used and free surface area for the garden only if garden data is available */}
          {garden && (
            <p>
              {usedSurface(plants)} m² used, {freeSurface(garden, plants)} m² free, {''}
              {garden.totalSurfaceArea} m² total
            </p>
          )}
          {/* Groups the plants by their type and displays each type */}
          {plantTypes.map((type) => (
            <p key={type}>{type}</p>
          ))}
          <ul>
            {plants
            .map((plant) => (
              <li key={plant.plantId}>{plant.plantType}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
