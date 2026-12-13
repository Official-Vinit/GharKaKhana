# GharKaKhana

GharKaKhana is a small MERN application for tracking food at home, finding recipes that fit the ingredients on hand, and keeping a shopping list. Its reminders use the dates entered by the user; they are not food-safety advice.

## Features

- Register and sign in with a cookie-backed session.
- Choose vegetarian, eggetarian, or non-vegetarian recipe visibility.
- Use separate Overview, My Kitchen, Recipes, Recipe Details, Shopping List, and Preferences pages.
- Add, edit, and remove kitchen items with quantities, fixed catalog units, and optional use-by dates.
- See items with dates in the next three days and items with past dates.
- Browse curated Indian recipes and view ingredient availability, missing amounts, and instructions.
- Add missing recipe quantities to a shopping list.
- Check off shopping items and move purchased quantities into the kitchen.

## Technologies

- MongoDB and Mongoose
- Express and Node.js
- React and Vite
- React Router for page navigation
- bcryptjs and JSON Web Tokens in an HTTP-only cookie

## Project structure

```text
backend/
  controllers/       Request handlers
  data/              Fixed ingredient catalog
  middlewares/       Cookie authentication
  models/            User, kitchen, shopping list, and recipe models
  routes/            Express routes
  services/          Diet visibility and recipe matching
  seedRecipes.js     Curated recipe seed
  index.js           Backend entry point
frontend/
  src/components/   Navigation, icons, recipe cards, and shared UI
  src/hooks/        Shared data loading
  src/pages/        Auth, overview, kitchen, recipes, shopping, and settings
  src/App.jsx       Session and page routes
  src/lib/api.js    Cookie-enabled API requests
```

## Requirements

- Node.js 20.19 or newer
- npm
- MongoDB, either a local instance or a hosted MongoDB connection string

## Setup

### Backend

From the project root:

```powershell
cd backend
npm install
```

Edit `backend/.env` and set `MONGODB_URI` and a long, random `JWT_SECRET`. For local development, `NODE_ENV` defaults to `development`; set it to `production` in your deployment. Keep `.env` private; it is ignored by Git.

Seed the curated recipes, then start the backend:

```powershell
npm run seed
npm run dev
```

The API listens on `http://localhost:5000` by default. Set `FRONTEND_URL` to the exact frontend origin if it differs from `http://localhost:5173`. The shopping receive action uses a MongoDB transaction, so MongoDB must run as a replica set (MongoDB Atlas already does this).

### Frontend

In a second terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local Vite URL printed by the frontend command. Set `VITE_API_URL` if the backend API is hosted at another address.

## Main API routes

| Feature | Routes |
| --- | --- |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/preference` |
| Ingredients | `GET /api/ingredients` |
| Kitchen | `GET /api/kitchen`, `POST /api/kitchen/items`, `PATCH /api/kitchen/items/:itemId`, `DELETE /api/kitchen/items/:itemId`, `GET /api/kitchen/use-soon` |
| Recipes | `GET /api/recipes`, `GET /api/recipes/suggestions`, `GET /api/recipes/:recipeId`, `POST /api/recipes/:recipeId/shopping`, `POST /api/recipes/:recipeId/cook` |
| Shopping | `GET /api/shopping`, `POST /api/shopping/items`, `PATCH /api/shopping/items/:itemId`, `DELETE /api/shopping/items/:itemId`, `POST /api/shopping/items/:itemId/received` |

All kitchen, recipe-personalization, and shopping routes require the signed-in user's cookie session.

## Recipe and quantity rules

The app uses one canonical ingredient name and one fixed unit per catalog item. Users select from the catalog; the backend supplies its name and unit. Recipes use those same values. Quantities are compared only when ingredient names and units match. A recipe marks an ingredient missing or insufficient with the remaining amount; it does not convert between unlike units.

Vegetarian users see vegetarian recipes. Eggetarian users see vegetarian and egg recipes. Non-vegetarian users see all three tags, with non-vegetarian recipes prioritized in browsing. Suggestions are ranked by use-soon matches, available quantity, complete ingredients, and cooking time.

Use-by values are stored as date-only strings. The app displays the entered date and a reminder, not a guarantee that food is safe or unsafe.

## Known limitations

- The starter catalog and recipe collection are intentionally small; the seed currently includes fourteen recipes.
- Adding more recipes requires using catalog ingredient names and their fixed units.
- Ingredient substitutions, recipe images, password reset, email notifications, and deployment are not included.
- The interface is a responsive multi-page MVP, not a production application.
- The app has not been published or deployed.

## Live Website (Deployed)
https://gharkakhana.vinme.in

## AI development notes

<a href = "https://docs.google.com/document/d/15epj8DhsKlgPEviGQMA1fJ83sWVLZKOr/edit?usp=drive_link&ouid=113482089852853508829&rtpof=true&sd=true">CodeZero usage document</a>
