//Describes the surface area required by one plant
export type SurfacePlant = {
  plantId: number;
  surfaceareaRequired: number;
};

//Describes the total usable surface area of a garden
export type SurfaceGarden = {
  totalSurfaceArea: number;
};

//Calculates the total surface used by all plants except the one being edited (if any) to avoid couting the same plant twice when updating its surface area.
export function usedSurface(plants: SurfacePlant[], editingPlantId?: number): number {
  // Add every plant's requiredsurface area, starting from 0
  const counted =
    editingPlantId === undefined
      ? plants
      : plants.filter((plant) => plant.plantId !== editingPlantId);
  return counted.reduce((sum, plant) => sum + plant.surfaceareaRequired, 0);
}

export function freeSurface(garden: SurfaceGarden, plants: SurfacePlant[]): number {
  // Subtract the used surface area from the garden's total capacity.
  return garden.totalSurfaceArea - usedSurface(plants);
}

//Checks whether a new plan fits without exceeding the garden capacidy.
export function fits(
  garden: SurfaceGarden,
  plants: SurfacePlant[],
  surfaceAreaRequired: number,
): boolean {
  // Compare the existing surface plus the nwew plant´s surface with capacity.
  return usedSurface(plants) + surfaceAreaRequired <= garden.totalSurfaceArea;
}

//Message when the new plant does not fit in the garden
//Calculates how many square meters the request exceeds the garden by.
export function shortfall(
  garden: SurfaceGarden,
  plants: SurfacePlant[],
  surfaceAreaRequired: number,
): number {
  // Calculate the amount over capacity after adding the new plant's required surface area.
  const over = usedSurface(plants) + surfaceAreaRequired - garden.totalSurfaceArea;

  // Return zero when the request fits within the garden's capacity, otherwise return the amount over capacity.
  return over > 0 ? over : 0;
}
