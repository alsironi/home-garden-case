# Approach

Someone with a garden wants to grow plants in their garden but first they need to know how many square meters of space are already used by existing plants, how many are free and whether the next plant fits in the free space, before the server returns a 400 response.

The API already enfoces the business logic of checking if the next plant fits in the free space, in `plant.service.ts` with the function `checkIfPlantFitsInGarden`: the sum of `surfaceAreaRequired`cannot exceed `garden.totalSurfaceArea`.

But it does not provide any information about how many square meters of space are already used by existing plants and how many are free. So we need to show the sum of `surfaceAreaRequired` and the `garden.totalSurfaceArea` on screen (frontend).

## Summary

## Out of Scope

- User: no foreign key from the user table in the garden table or in the plant table. There´s no way to relate a user to a garden or a plant.

# Design Lecture

## Step 1: README.md
It only contains the basic information about the state of the project (only backend), how to run it and how to add a frontend. No product brief.

## Step 2: Services, the business logic
I start to look for the business logic rejected by the code so I search for "throw new Error" and I find the following results:
  - garden.service.ts: this service only checks if an specific garden exists to perform an operation on it and throws an error if it does not exist.
  - plant.service.ts: Here it seems like the business logic is trying to enforce a more complex rule than just checking if the garden exists. It checks if a plant fits in the garden by checking if the sum of `surfaceAreaRequired` and `totalUsedArea` exceeds `garden.totalSurfaceArea` and throws an error if it does. This is the business logic that we need to show on the frontend. 

## Step 3: Database, the data model (tables creation)
Now I start to look for `surfaceAreaRequired` to keep pulling the strings and I find the following results:
  - type.ts: Where the definition of the propperties of the plant is defined, including `surfaceAreaRequired` (number).
  - migration001.ts: Where the table for the plant is created and the column `surfaceAreaRequired` is defined as a number. It also defines the table for the garden and the column `totalSurfaceArea` as a number. I also find foreign keys from the garden table inside the plant table (plant.gardenId` poiting to garden). But there is no foreign key from the user table in the garden table or in the plant table. There´s no way to relate a user to a garden or a plant (out of scope).

## Step 4: Schema, the data model validation (vocabulary)
Next result for `surfaceAreaRequired` is in:
  - plant.schema.ts: Where I also find `plantType`, that can only be one of the following values: "FLOWER", "FRUIT", "VEGETABLE" or "HERB"; and `latitude` and `longitude`, both must either both be present or neither. The rest of the fields like `moisture`, `species` of `datePlanted`are not blocking the business logic so we keep them out of the scope of this case.

## Step 5: Endpoints in routes
With no more results for `surfaceAreaRequired` I go back to the business logic and ask myself: whats the goal we are trying to achieve? The answer is to show the available square meters of space in the garden before the user tries to add a new plant. So, which requests does the busines logic need to achieve that? The answer is four endpoints/fetches:
  - The registration of a new plant: "createPlant" (POST /plants).
  - Check the plants already in the garden: "getPlantsByGardenId" (GET /plants/garden/:gardenId).
  - Two endpoints to print the sum of `surfaceAreaRequired` and the `garden.totalSurfaceArea` on screen:.
    - Check the garden by id: "getGardenById" (GET /gardens/:id).
    - Check all gardens: "getAllGardens" (GET /gardens).

## Observations
Inspecting the remaining /plugins folder in the tree of the project I find suspicious files names:
  - `plugins/random-errors.ts`: It simulates API failures and test retries with "enabled=true", “errorRate = 10” and “statusCode = 500”. So 1/10 requests will fail with a 500 error code. This is useful to test the frontend error handling.
  - `plugins/slow-api.ts`: It simulates a slow API with “enabled = true”, “minDelay = 200” and “maxDelay = 2000”. So the API will take between 200ms and 2s to respond. This is useful to test the frontend loading state.

The rest of the files inside /plugins are just utilities and documentation. 

# Frontend

## React
We use React to manage the user interface and handle the state of the application. The key aspects include:
- `garden.api.ts`: Contains the API functions to interact with the backend for garden-related operations.
  - Hooks: Custom hooks like `useGardenRequest` to manage asynchronous requests and state.
  - `useCallback` to pass behavior into functions such as telling map, filter or other array methods how to process the elements like the garden list or plant list items.
  - State Management: 
    - `useState` 
    - `useEffect` to manage side effects in the component like loading the garden details.
- `garden.ts`: Contains the types related to the garden domain, such as `Garden` and `Plant`.
