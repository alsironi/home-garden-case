//Describes the surface area required by one plant
export type SurfacePlant = {
  plantId: number;
  surfaceAreaRequired: number;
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
  return counted.reduce((sum, plant) => sum + plant.surfaceAreaRequired, 0);
}

export function freeSurface(
  garden: SurfaceGarden,
  plants: SurfacePlant[],
  editingPlantId?: number,
): number {
  // Subtract the used surface area from the garden's total capacity.
  return garden.totalSurfaceArea - usedSurface(plants, editingPlantId);
}

//Checks whether a new plan fits without exceeding the garden capacidy.
export function fits(
  garden: SurfaceGarden,
  plants: SurfacePlant[],
  surfaceAreaRequired: number,
  editingPlantId?: number,
): boolean {
  // Compare the existing surface plus the nwew plant´s surface with capacity.
  return usedSurface(plants, editingPlantId) + surfaceAreaRequired <= garden.totalSurfaceArea;
}

//Calculates how many square meters the request exceeds the garden by. A message will show when the new plant does not fit in the garden.
export function shortfall(
  garden: SurfaceGarden,
  plants: SurfacePlant[],
  surfaceAreaRequired: number,
  editingPlantId?: number,
): number {
  // Calculate the amount over capacity after adding the new plant's required surface area.
  const over = usedSurface(plants, editingPlantId) + surfaceAreaRequired - garden.totalSurfaceArea;

  // Return zero when the request fits within the garden's capacity, otherwise return the amount over capacity.
  return over > 0 ? over : 0;
}
