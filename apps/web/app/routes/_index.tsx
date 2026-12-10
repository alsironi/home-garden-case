import { FormEvent, useCallback, useEffect, useState } from "react";
import { getGarden, listGardens, createGarden, listPlants, createPlant, updatePlant, deletePlant, isApiFailure, updateGarden, deleteGarden } from "../../src/api/garden-api";
import { useGardenRequest } from "../../src/api/use-garden-request";
import { fits, freeSurface, shortfall, usedSurface } from "../../src/domain/garden-capacity";
import { Plant, PlantType, Garden } from "../../src/domain/garden";

const plantTypes = [`vegetable`, `fruit`, `flower`];

// 
const emptyDraft = {
  plantName: '',
  species: '',
  plantType: 'vegetable' as PlantType,
  plantingDate: '',
  surfaceAreaRequired: '',
  idealHumidity: '',
};

// Numbers stay strings in the draft to simplify input handling. They will be converted to numbers when sending the request.
  const emptyGardenDraft = {
    gardenName: '',
    totalSurfaceArea: '',
    locationDescription: '',
  };

// First load the garden list, then load the plants for the selected garden, calculate used and remaining surface area.
export default function Index(){
  /** Plant State */

  // Stores the selected garden.
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Stores the draft (whats written in the form inputs) for the plant being added or edited.
  const [draft, setDraft] = useState(emptyDraft);

  // Only stores the ID of the plant currently being edited, if any, not a copy of the plant.
  const [editingPlantId, setEditingPlantId] = useState<number | null>(null);

  // Stores a validation message when the requested plant does not fit.
  const [blockMessage, setBlockMessage] = useState<string | null>(null);

  // Stores an error message when removing a plant fails.
  const [removeError, setRemoveError] = useState<{plantId: number; message: string} | null>(null);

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

  // One request for both actions: creating a new plant and editing an existing one.
  const saveRequest = useGardenRequest(() => {
    // Reject if no garden is selected
    if(selectedId === null) {
      return Promise.reject(new Error('No garden selected.'));
    }
    // Prepare the same request body for creating a new plant or editing an existing one as both calls require the same data structure.
    const body = {
      plantName: draft.plantName,
      species: draft.species,
      plantType: draft.plantType,
      // ISO formatting for the planting date
      plantationDate: new Date(draft.plantingDate).toISOString(),
      surfaceAreaRequired: Number(draft.surfaceAreaRequired),
      idealHumidityLevel: Number(draft.idealHumidity),
      gardenId: selectedId!,
    };
    // Editing an existing plant if editingPlantId is not null.
    if(editingPlantId !== null) {
      return updatePlant(editingPlantId, body);
    }
    // If not editing, create a new plant.
    return createPlant(body);
  });

  // Side effect of creating or editing a plant
  // It runs when a save finishes OK, refreshes the numbers and go back to "new plant"
  useEffect(() => {
    if(saveRequest.status !== 'ready' || selectedId === null) {
      return;
    }
    setDraft(emptyDraft); // Clear the draft after successfully creating or editing a plant
    // Reset the editing state and clear any block messages after saving.
    setEditingPlantId(null); // Reset the editing plant ID after saving
    setBlockMessage(null); // Clear any previous validation message
    // Execute the detail request to refresh the garden and plant details (free square meters)
    void detailRequest.execute();
  }, [saveRequest.status, detailRequest.execute]);

  /** Garden State Tracking */

  // Issues with the garden draft.
  const [gardenDraft, setGardenDraft] = useState(emptyGardenDraft);
  
  // Issues with the garden itself (e.g., validation messages).
  const [gardenMessage, setGardenMessage] = useState<string | null>(null);

  // Tracks the garden being edited, if any
  const [editingGardenId, setEditingGardenId] = useState<number | null>(null);

  // Creates the request state for the garden list.
  const gardensRequest = useGardenRequest(listGardens);

  // Loads the garden list when the execute function is available.
  useEffect(() => {
    void gardensRequest.execute();
  }, [gardensRequest.execute]);

  // Submits the garden draft to create a new garden.
  const saveGardenRequest = useGardenRequest(() => {
    const body = {
      gardenName: gardenDraft.gardenName,
      totalSurfaceArea: Number(gardenDraft.totalSurfaceArea),
      locationDescription: gardenDraft.locationDescription || null,
    };
    // PUT or POST request to create a new garden
    if(editingGardenId !== null) {
      return updateGarden(editingGardenId, body);
    }
    return createGarden(body);
  });

  // Side effect of creating a garden
  // It runs when a save finishes OK, refreshes the garden list and clears the draft.
  useEffect(() => {
    if(saveGardenRequest.status !== 'ready' || !saveGardenRequest.data) {
      return;
    }
    setGardenDraft(emptyGardenDraft); // Clear the garden draft after successfully creating a garden
    setGardenMessage(null); // Clear any previous garden message
    setSelectedId(saveGardenRequest.data.gardenId);
    void gardensRequest.execute(); // Refresh the garden list
  }, [saveGardenRequest.status]);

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

  // Percentage of the garden's surface area that is used by plants - for the capacity bar.
  const percent = garden?.totalSurfaceArea === 0 ? 100 : (usedSurface(plants) / (garden?.totalSurfaceArea ?? 1)) * 100;
  const level = percent >= 100 ? 'full' : percent >= 80 ? 'high' : 'low';

  /** Plant Actions */

  // Copies the plant's details into the draft for editing.
  function editPlant(plant: Plant) {
    setEditingPlantId(plant.plantId);
    // Populate the draft with the plant's current details for editing.
    setDraft({
      plantName: plant.plantName,
      species: plant.species,
      plantType: plant.plantType,
      plantingDate: plant.plantationDate.slice(0, 10),// Extracts the date portion (YYYY-MM-DD) for the input field
      surfaceAreaRequired: String(plant.surfaceAreaRequired),
      idealHumidity: String(plant.idealHumidityLevel),
    });
    setBlockMessage(null); // Clear any previous validation message
  }

  // Cancels the editing of a plant and resets the draft.
  function cancelEdit() {
    setEditingPlantId(null);
    setDraft(emptyDraft);
    setBlockMessage(null);
  }

  // Removes a plant by its ID after user confirms, then reloads the garden details.
  async function removePlant(plantId: number) {
    //Delete
    if(!window.confirm('Are you sure you want to delete this plant?. It squares meters will be freed.')) {
      return;
    }
    try {
      await deletePlant(plantId);
      setRemoveError(null); // Clear any previous remove error
    } catch (error) {
      setRemoveError({ plantId, message: isApiFailure(error) ? error.message : 'Could not remove plant.' });
      return;
    }
    // Removing the plant thats being edited would leave the form pointing to nowhere, so we cancel the edit.
    if(editingPlantId === plantId){
      cancelEdit();
    }
    // Reload the garden details after removing the plant.
    void detailRequest.execute();
  }

  // Handles the submission of the plant form.
  function onSubmit(event: FormEvent) {
    // Here you would add the logic to handle the submission of the plant draft.
    event.preventDefault();
    // Here you would add the logic to check if the plant fits in the garden and set the block message if it doesn't.
    if(!garden) {
      setBlockMessage('No garden selected.');
      return;
    }
    
    // Converts the requested surface area from the draft into a number.
    const requested = Number(draft.surfaceAreaRequired);
    
    // While editing, the plant´s current surface area is considered in the fit calculation.
    // Determine the ID of the plant being edited and remove it from the fit calculation.
    // null becomes undefined because the fits function expects an undefined value when no plant is being edited.
    const editingId = editingPlantId ?? undefined
    if(!fits(garden, plants, requested, editingId)) {
      setBlockMessage(`Does not fit. Short by ${shortfall(garden, plants, requested, editingId)} m².`);
      return;
    }
    setBlockMessage(null); // Clear any previous validation message
    // Executes the save request to either create a new plant or update an existing one.
    void saveRequest.execute();
  }

   /** Garden Actions */

  // Handles the submission of the garden form.
  function onGardenSubmit(event: FormEvent) {
    event.preventDefault();
    const total = Number(gardenDraft.totalSurfaceArea);
    // The API does not check this on PUT: shrinking would leave existing plants without enough space.
    if(editingGardenId !== null && total < usedSurface(plants)) {
      setGardenMessage(`Plants already use ${usedSurface(plants)} m². Remove some plants or increase the total surface area.`);
      return;
    }
    setGardenMessage(null); // Clear any previous garden message
    void saveGardenRequest.execute();
  }

  // Initiates the editing of an existing garden.
  function editGarden(garden: Garden) {
    setEditingGardenId(garden.gardenId);
    setGardenDraft({
      gardenName: garden.gardenName,
      totalSurfaceArea: String(garden.totalSurfaceArea),
      locationDescription: garden.locationDescription ?? '',
    });
  }

  // Cancels the editing of a garden.
  function cancelGardenEdit() {
    setEditingGardenId(null);
    setGardenDraft(emptyGardenDraft);
    setGardenMessage(null); // Clear any previous garden message
  }

  // Deletes a garden by its ID.
  async function removeGarden(gardenId: number) {
    //
    if (!window.confirm('Are you sure you want to delete this garden and all its plants?')) {
      return;
    }
    try {
      await deleteGarden(gardenId);
      setSelectedId(null);
      void gardensRequest.execute();
    } catch (error) {
      setGardenMessage(isApiFailure(error) ? error.message : 'Failed to delete garden.');
    }
  }
  
  // Renders the gardens page and its request states.
  return (
    <main className="page">
      <aside className="card">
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
        {/* Add Garden form */}
        <form className="form-grid" onSubmit={onGardenSubmit}>
          <label className="field">
            <input // Captures the garden name.
            value={gardenDraft.gardenName}
            onChange={(event) => setGardenDraft({ ...gardenDraft, gardenName: event.target.value })}
            placeholder="Garden Name"
            required />
          </label>
          <label className="field">
            <input // Captures the total surface area of the garden.
            type="number"
            min={0}
            value={gardenDraft.totalSurfaceArea}
            onChange={(event) => setGardenDraft({ ...gardenDraft, totalSurfaceArea: event.target.value })}
            placeholder="Total Surface (m²)"
            required />
          </label>
          <label className="field">
            <input // Optional location description. The API accepts null.
            value={gardenDraft.locationDescription}
            onChange={(event) => setGardenDraft({ ...gardenDraft, locationDescription: event.target.value })}
            placeholder="Location (optional)"
            />
          </label>
          <button className="btn" type="submit">{editingGardenId !== null ? 'Save Garden' : 'Add Garden'}</button>
          {/* Request status message for adding a garden */}
          {saveGardenRequest.status === 'loading' && <p style={{color: 'blue'}}>Saving...</p>}
          {saveGardenRequest.failure?.kind === 'rejected' && (
            <p style={{color: 'red'}}>{saveGardenRequest.failure.message}</p>
          )}
          {saveGardenRequest.failure?.kind === 'retryable' && (
            <p style={{color : 'red'}}>{saveGardenRequest.failure.message}
              <button className="btn" type="button" onClick={() => void saveGardenRequest.execute()}>
                Retry
              </button>
            </p>
          )}
        </form>
        {/* Shows the list of available gardens and a button to select each garden */}
        <ul>
          {gardens.map((garden) => (
            <li key={garden.gardenId}>
              <button type="button"
              aria-current={garden.gardenId === selectedId ? 'true' : undefined}
              onClick={() => setSelectedId(garden.gardenId)}>
                {garden.gardenName}
                {garden.locationDescription ? `, ${garden.locationDescription}` : ''}
                {`(${garden.totalSurfaceArea} m²)`}
                </button>
            </li>
          ))}
        </ul>
      </aside>
      {/* Renders the details of the selected garden and its plants only after the user has selected a garden */}
      {selectedId !== null && (
        <section className="card">
          <h2>{garden?.gardenName ?? 'Garden Details'}</h2>
          {garden && (
            <>
            <button className="btn" type="button" onClick={() => editGarden(garden)}>
              Edit Garden
            </button>
            <button className="btn btn--danger" type="button" onClick={() => void removeGarden(garden.gardenId)}>
              Delete Garden
            </button>
            {editingGardenId !== null && (
              <button className="btn" type="button" onClick={cancelGardenEdit}>
                Cancel
              </button>           
            )}
            </>
          )}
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
            <>
              <div className="meter" role="meter" data-level={level}
                aria-label="Garden capacity"
                aria-valuemin={0}
                aria-valuemax={garden.totalSurfaceArea}
                aria-valuenow={usedSurface(plants)}>
                <div className="meter__fill" style={{ width: `${Math.min(percent, 100)}%`}}></div>
              </div>
              <p>{freeSurface(garden, plants)} m² free of {garden.totalSurfaceArea} m²</p>
            </>
          )}
          {/* Section - Plants by Type: Groups and displays plants according to their type */}
          {plantTypes.map((type) => (
            <section key={type}>
              <h3>{type}</h3>
              <ul>
                {plants
                  .filter((plant) => plant.plantType === type)
                  .map((plant) => (
                    <li key={plant.plantId}>
                      {plant.plantName} <span className="badge">{plant.surfaceAreaRequired} m²</span>
                      {/*  */}
                      <button
                      className="btn"
                        type="button"
                        onClick={() => editPlant(plant)}
                      >
                        Edit
                      </button>
                      <button
                      className="btn btn--danger"
                        type="button"
                        onClick={() => void removePlant(plant.plantId)}
                      >
                        Delete
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
          {/* Section - Remove Error: A failed attempt to remove a plant will display an error message to inform the user they can retry */}
          {removeError && (
            <p role="alert">
             {removeError.message}{''}
             <button type="button" onClick={() => void removePlant(removeError.plantId)}>Retry</button>
            </p>
          )}
          {/* Section - Plant Form: Tell the user whether they are adding a new plant or editing an existing one */}
          <h4>{editingPlantId === null ? 'New Plant' : 'Editing Plant'}</h4>
          <form action="" onSubmit={onSubmit}> {/* */}
            <input // Captures the plant name.
            value={draft.plantName} //
            onChange={(event) => setDraft({ ...draft, plantName: event.target.value})}// Update only the plant name
            placeholder="Name"
            type="text" /> 
            <input // Captures the plant species.        
            value={draft.species} //
            onChange={(event) => setDraft({ ...draft, species: event.target.value})}// Update only the plant species
            placeholder="Species"
            type="text" />  
            <select // Captures the plant type.        
            value={draft.plantType} //
            onChange={(event) => setDraft({ ...draft, plantType: event.target.value as PlantType})}// Update only the typed category.
            >
              <option value="vegetable">vegetable</option>
              <option value="fruit">fruit</option>
              <option value="flower">flower</option>
            </select> 
            <input // Captures the plant requiredsurface area.
            value={draft.surfaceAreaRequired} //
            onChange={(event) => setDraft({ ...draft, surfaceAreaRequired: event.target.value})}// Update only the surface area
            placeholder="Surface Area (m²)"
            type="number"
            required
            min={0}
            step="any"
             />
            <input // planting date
            value={draft.plantingDate} //
            onChange={(event) => setDraft({ ...draft, plantingDate: event.target.value})}// Update only the planting date
            placeholder="Planting Date"
            type="date"
            required />
            <input // humidity requirement
            value={draft.idealHumidity} //
            onChange={(event) => setDraft({ ...draft, idealHumidity: event.target.value})}// Update only the humidity requirement
            placeholder="Humidity (0-100)"
            type="number"
            min={0}
            max={100}
            step="any"
            />
            {/*  The label says which action is being performed: adding a new plant or editing an existing one */}
            <button type="submit">{editingPlantId !== null ? 'Save Plant' : 'Add Plant' }</button>
            {/* Cancel button for editing a plant */}
            {editingPlantId !== null && (<button type="button" onClick={cancelEdit}>Cancel</button>)}
            {/* Error message for adding a plant that does not fit the garden's requirements */}
            {blockMessage && <p style={{ color: 'red' }}>{blockMessage}</p>}
            {/* Loading message for the create request */}
            {saveRequest.status === 'loading' && <p style={{ color: 'blue' }}>Saving...</p>}
            {/* A 400 on PUT indicates a failed save request: "Plant ... not found" (404) */}
            {saveRequest.failure?.kind === 'rejected' && <p style={{ color: 'red' }}>{saveRequest.failure?.message}</p>}
            {saveRequest.failure?.kind === 'retryable' && <p style={{ color: 'red' }}>{saveRequest.failure?.message}
              {/* Do the same as Submit: resends the PUT with the draft data */}
              <button type="button" onClick={() => saveRequest.execute()}>
              Retry
              </button></p>}
          </form>
        </section>
      )}
    </main>
  )
}
