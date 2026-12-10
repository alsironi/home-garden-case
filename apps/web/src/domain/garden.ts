//Defines the allowed categories of plants.
export type PlantType = `vegetable` | `fruit` | `flower`;

// Domain boundary for the garden so the UI has explicit types to work with
export type Garden = {
  gardenId: number;
  gardenName: string;
  totalSurfaceArea: number;
  locationDescription?: string;
};

// Body POST for /gardens endpoint. The id is assigned by the API.
export type NewGarden = {
  gardenName: string;
  totalSurfaceArea: number;
  locationDescription?: string | null;
};

// Plant domain boundary
export type Plant = {
  plantId: number;
  plantName: string;
  plantType: PlantType;
  surfaceAreaRequired: number;
  gardenId: number;
};

// body of POST/plants with all required fields to create a new plant
export type NewPlant = {
  plantName: string;
  species: string;
  plantType: PlantType;
  plantationDate: string; // ISO date string
  surfaceAreaRequired: number;
  idealHumidityLevel: number;
  gardenId: number;
};
