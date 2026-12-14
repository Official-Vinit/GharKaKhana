# GharKaKhana

GharKaKhana is a home-kitchen and recipe-planning app for Indian households. Track ingredients already at home, find recipes that fit them, and keep a shopping list. The app helps users use food they have; date reminders are based on dates the user enters and are not food-safety advice.

<img src= "overview.png" height="500"><img>
<img src= "recipes.png" height="500"><img>

## Mobile View
<span>
<img src = "kitchen.jpeg" height="500"></img>
<img src = "shopping.jpeg" height="500"></img>
</span>

## Features

- Create an account and sign in using a secure, HTTP-only cookie.
- Set vegetarian, eggetarian, or non-vegetarian recipe preferences.
- Add kitchen ingredients from a fixed catalog with defined units and optional use-by dates.
- See kitchen reminders for dates coming soon or already passed.
- Browse Indian recipes ranked by ingredient availability and cooking time.
- Compare required recipe quantities with kitchen quantities and add missing amounts to the shopping list.
- Mark purchased items and move them into the kitchen.
- Cook a fully matched recipe from the Overview or Recipes page. Confirm the ingredients first; the server rechecks the stock and deducts the recipe quantities from the kitchen.
- Use separate pages for Overview, My Kitchen, Recipes, Recipe Details, Shopping List, and Preferences.

## Technologies

- **Frontend:** React, Vite, React Router, CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication:** bcryptjs, JSON Web Tokens, HTTP-only cookies
- **Security:** express-rate-limit, input validation, token-version session invalidation
- **Hosting:** Vercel for the frontend and Render for the backend

## Application architecture

The frontend is a React single-page application. It calls the Express API with cookie credentials. The API authenticates protected requests, reads and updates each user's kitchen and shopping list in MongoDB, and calculates recipe matches from the fixed ingredient catalog.

```mermaid
flowchart LR
    U[User] --> FE[React and Vite frontend]
    FE -->|HTTP API with cookie| API[Express API]
    API --> AUTH[Auth middleware and controllers]
    API --> DOMAIN[Kitchen, recipe, shopping controllers]
    DOMAIN --> MATCH[Recipe matching service]
    AUTH --> DB[(MongoDB)]
    DOMAIN --> DB
```

The backend is organized by responsibility:

```text
backend/
  controllers/    API request handlers
  data/           Fixed ingredient catalog
  middlewares/    Authentication and login/registration limits
  models/         User, kitchen, shopping-list, and recipe schemas
  routes/         API route definitions
  services/       Recipe matching and diet preference rules
  seedRecipes.js  Curated Indian recipe data
  index.js        Express app and server startup
frontend/
  src/components/ Shared interface components
  src/hooks/      Shared data-loading hook
  src/pages/      Overview, kitchen, recipes, shopping, and settings pages
  src/lib/api.js  Cookie-enabled API client
  vercel.json     Client-side route fallback for Vercel
```

## Requirements

- Node.js 20.19 or newer
- npm
- MongoDB configured as a replica set (MongoDB Atlas supports transactions)

The app uses MongoDB transactions when moving purchased items into the kitchen and when recording a cooked recipe.

## Local setup and installation

### 1. Configure and start the backend

In a terminal from the project root:

```powershell
cd backend
npm install
```

Create `backend/.env` with your MongoDB connection string and a long random JWT secret:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=<long-random-secret>
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Keep `.env` private. It is excluded from Git. `NODE_ENV` defaults to `development` if omitted locally.

Seed the recipes, then start the API:

```powershell
npm run seed
npm run dev
```

The API listens on `http://localhost:5000` by default.

### 2. Configure and start the frontend

Open a second terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local Vite URL, normally `http://localhost:5173`. The local API defaults to `http://localhost:5000/api`. To use another API address, set `VITE_API_URL` in the frontend environment, including the `/api` suffix.

## Build and code checks

From the `frontend` folder:

```powershell
npm run lint
npm run build
```

The backend provides `npm start`, `npm run dev`, and `npm run seed` scripts. A backend automated test suite has not been added yet.

## Short demonstration

1. Create an account and choose a food preference.
2. Open **My Kitchen** and add a few ingredients, using the catalog's suggested units. Optionally enter use-by dates.
3. Open **Recipes**. Recipes are ranked by how much of each recipe is currently available.
4. For a recipe with a full match, select **Make this meal**. Review the ingredient amounts and confirm that you made it.
5. Return to **My Kitchen** to see the remaining amounts. For recipes with missing ingredients, add the missing quantities to your shopping list, then move purchased items into the kitchen.

## Main API routes

| Feature | Routes |
| --- | --- |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/preference` |
| Ingredients | `GET /api/ingredients` |
| Kitchen | `GET /api/kitchen`, `POST /api/kitchen/items`, `PATCH /api/kitchen/items/:itemId`, `DELETE /api/kitchen/items/:itemId`, `GET /api/kitchen/use-soon` |
| Recipes | `GET /api/recipes`, `GET /api/recipes/suggestions`, `GET /api/recipes/:recipeId`, `POST /api/recipes/:recipeId/shopping`, `POST /api/recipes/:recipeId/cook` |
| Shopping | `GET /api/shopping`, `POST /api/shopping/items`, `PATCH /api/shopping/items/:itemId`, `DELETE /api/shopping/items/:itemId`, `POST /api/shopping/items/:itemId/received` |

All kitchen, personalized recipe, and shopping routes require a signed-in user's cookie session.

## Recipe and quantity rules

Each ingredient has one canonical display name and a fixed unit in the catalog. Users select ingredients from that catalog. Recipes use the same names and units, so the app compares quantities only when both match. It does not convert between unlike units. The cooking action checks that every recipe ingredient is fully available and performs the deduction in a MongoDB transaction.

Vegetarian users see vegetarian recipes. Eggetarian users see vegetarian and egg recipes. Non-vegetarian users see all three diet tags, with non-vegetarian recipes prioritized. Suggestions are ranked by use-soon matches, ingredient availability, complete ingredients, cooking time, and diet preference.

Use-by dates are optional, user-entered reminders. They do not determine whether food is safe to eat.

## Deployment

The project is structured for separate deployment:

- **Backend on Render:** set the service root directory to `backend`, the build command to `npm install`, and the start command to `npm start`. Configure `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, and `FRONTEND_URL` as environment variables. Set `FRONTEND_URL` to the exact HTTPS origin of the Vercel frontend.
- **Frontend on Vercel:** set the project root directory to `frontend`, the build command to `npm run build`, and the output directory to `dist`. Set `VITE_API_URL` to the Render service URL ending in `/api`, for example `https://your-service.onrender.com/api`.
- Ensure the MongoDB deployment supports transactions. The Vercel route rewrite in `frontend/vercel.json` allows direct visits and refreshes on client-side routes.

## AI development experience: Code0

Usage documentation is added in the repo.

Code0 helped guide development from the initial problem framing through design choices, security review, and code review. I first explained the kitchen food-waste problem and the planned solution so Code0 could provide context-aware suggestions. I reviewed its recommendations and made the product decisions and code changes myself.

Specific tasks where I used Code0:

1. **Initial ideation and scope:** outlined the problem and planned approach, then used Code0's suggestions to identify important product and data-design decisions.
2. **Ingredient and date design:** used Code0's feedback to standardize each catalog ingredient's unit for reliable recipe matching, and to make use-by dates optional user-entered reminders.
3. **Diet preference design:** refined recipe visibility to three clear preferences: vegetarian, eggetarian, and non-vegetarian.
4. **Security review:** asked the Security Reviewer to identify authentication risks. I added login and registration rate limits, explicit environment handling for cookie security, and token-version checks so logout invalidates existing tokens.
5. **Branch review and bug fixes:** used the PR Reviewer and Bug Hunter to identify and work through issues in authentication, shopping transfers, and settings state before finalizing changes.

Code0 also helped visualize application functions and their connections. Its feedback was used to guide the mappings and the application's development workflow.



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
