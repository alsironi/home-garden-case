# ItpHomeGarden

This repository uses an [Nx Monorepo](https://nx.dev/) setup, feel free to add you frontend inside this repository or create a separate repository.

## Prerequisites

You have Node.js installed on your machine and ran:

```sh
npm install
```

## Run backend

To run the backend, you can use this command

```sh
npx nx dev api
```

Once it's running, you can check out the api specs at http://localhost:3000/docs

## How to add your frontend

You can use the [Nx Docs](https://nx.dev/docs/technologies) to add your frontend to this repository.
For example, to add Remix, run this:

```sh
npx nx add @nx/remix
npx nx g @nx/remix:app apps/web
```

After installation, you can run the web application using:
```sh
npx nx dev web
```

## Create a test garden

The API must be on port 3000. Required: gardenName and totalSurfaceArea. locationDescription is optional. Either both latitude and longitude must be provided, or neither.

From the root of the repo:

```sh
curl -s -X POST http://localhost:3000/gardens \
  -H 'content-type: application/json' \
  -d '{"gardenName":"your_garden_name","totalSurfaceArea":10,"locationDescription":"your_location_description"}'
```

The response includes `gardenId`. Check the list using `curl -s http://localhost:3000/gardens` and reload http://localhost:5173/.

The same in the browser: http://localhost:3000/docs, “Gardens” section, POST `/gardens`, “Try it out”—the same JSON.