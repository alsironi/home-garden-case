//Describes the surface area required by one plant
export type SurfacePlant = {
  plantId: number;
  surfaceareaRequired: number;
};

//Describes the total usable surface area of a garden
export type SurfaceGarden = {
  totalSurfaceArea: number;
};

//Calculates the total surface area currently used by all plants
export function usedSurface(plants: SurfacePlant[]): number {
  // Add every plant's requiredsurface area, starting from 0
  return plants.reduce((sum, plant) => sum + plant.surfaceareaRequired, 0);
} 

//Checks whether a new plan fits without exceeding the garden capacidy.
export function fits (
  garden: SurfaceGarden;
  plants: SurfacePlant[];
  surfaceAreaRequired: number;
): boolean {
  return usedSurface(plants) + surfaceAreaRequired <= garden.totalSurfaceArea;
}