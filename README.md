# Vagabond AI - Full-Stack AI Travel Planner

Vagabond AI is a production-ready, multi-user travel planning application that automatically constructs custom day-by-day itineraries, hotel suggestions, weather-smart packing checklists, and local safety advisors using **Google Gemini 2.5 Flash**.

---

## Architecture Diagram

The system follows a clean architecture pattern with a clear separation of concerns between layers:

```mermaid
graph TD
  subgraph Frontend (Next.js 15)
    UI[React Components / App Router] --> Context[AuthContext / API Services]
    Context --> Axios[Axios Interceptors]
  end

  subgraph Backend (Express.js & TypeScript)
    Server[server.ts] --> Middleware[Security & Auth Guards]
    Middleware --> Routes[Express Routes]
    Routes --> Controllers[Auth & Trip Controllers]
    Controllers --> Mongoose[Mongoose Schemas]
    Controllers --> Gemini[Gemini 2.5 Flash Service]
  end

  subgraph Database & Services
    Mongoose --> Atlas[(MongoDB Atlas)]
    Gemini --> Google[Google Gemini API]
  end

  Axios -- HTTPS / JSON Web Token --> Server
```

---

## Features

* **Secure Authentication**: Register and login securely using password hashing (bcryptjs) and JWT tokens.
* **AI Itinerary Creator**: Generate custom daily timelines containing Morning, Afternoon, and Evening activities.
* **Estimated Travel Budget**: Auto-calculated projections for food, transport, lodging, and activities.
* **Hotel Picker**: Suggests distinct hotel recommendations across Budget, Mid-range, and Luxury categories.
* **AI Packing Assistant (Creative Feature)**: A dynamic list categorized by Documents, Clothing, Toiletries, and Gear, tailored to the destination's weather/season. Checked items persist in MongoDB.
* **Smart Travel Risk Advisor (Premium Feature)**: Local safety warnings, common scams, weather alerts, health regulations, and etiquette guidelines.
* **Itinerary Editing**: Instantly add or delete activities.
* **Day Optimizer**: Regenerate individual itinerary days using Gemini by supplying local context prompts.

---

## Database Design

### User Schema
* `name` (String, required): User's full name.
* `email` (String, required, unique): Validated email address.
* `password` (String, required): Encrypted with bcryptjs.
* `createdAt` / `updatedAt`: Auto-timestamps.

### Trip Schema
* `userId` (ObjectId, ref: 'User', indexed): Owner of the trip.
* `destination` (String, required): Destination name.
* `durationDays` (Number, required): Trip length (1-14 days).
* `budgetTier` (String, enum: ['Low', 'Medium', 'High']): Selected tier.
* `interests` (Array of Strings): Traveler's preferences.
* `itinerary`: Array of:
  * `dayNumber` (Number)
  * `activities`: Array of `{ title: String, description: String, estimatedCost: Number, timeOfDay: Enum }`
* `estimatedBudget`: `{ transport: Number, accommodation: Number, food: Number, activities: Number, total: Number }`
* `hotels`: Array of `{ name: String, rating: Number, pricePerNight: Number, category: Enum }`
* `packingList`: Array of `{ item: String, category: String, isPacked: Boolean }`
* `riskAdvisor`: `{ safetyTips: [String], scamAwareness: [String], weatherWarnings: [String], healthPrecautions: [String], localEtiquette: [String] }`
* `createdAt` / `updatedAt`: Auto-timestamps.

---

## Authentication & Authorization Flow

1. **User Sign Up/In**: User posts credentials to `/api/auth/register` or `/api/auth/login`.
2. **Token Handshake**: Backend verifies passwords, signs a JWT (holding `id` and `email`), and returns it along with basic user details.
3. **Storage**: Frontend caches the JWT in `localStorage`.
4. **API Requests**: Axios interceptors automatically bind `Authorization: Bearer <token>` to all protected endpoints.
5. **Validation Guard**: Backend auth middleware protects `/api/trips/*` routes, matching the database query strictly to `userId = req.user.id`, preventing horizontal privilege escalations.

---

## AI Agent Design & Creative Features

### 1. Itinerary Generator
Uses structured JSON schemas sent via prompt engineering to Gemini 2.5 Flash, returning a valid JSON payload comprising the itinerary layout, estimated budgets, hotel recommendations, weather packing list, and local risk advisories.

### 2. Weather-Aware Packing Assistant
Analyzes the destination's climate season to generate appropriate packing essentials, divided cleanly into Categories (Clothing, Gear, Documents, Toiletries). Travelers can tick packed items off their list, which persists in MongoDB.

### 3. Smart Travel Risk Advisor (Premium Feature)
Gives travelers a comprehensive heads-up regarding local scam tactics (e.g. ticket scams in Paris, transport scams in Bali), climate notices, vaccinations, and essential behavioral protocols.

---

## Setup Instructions

### Prerequisites
* Node.js (v18+)
* MongoDB Atlas cluster database

### 1. Configure Environment
Create a `.env` file inside `backend/` and copy parameters from `.env.example`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/dbname
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Create a `.env.local` inside `frontend/` containing:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 2. Start Backend
```bash
cd backend
npm install
npm run dev
```

### 3. Start Frontend
```bash
cd ../frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## Deployment Instructions

### Backend (Render)
1. Link your backend GitHub repository to **Render**.
2. Select **Web Service**. Set runtime environment to `Node`.
3. Build command: `npm install && npm run build`.
4. Start command: `npm start`.
5. Enter environmental variables (`MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`) under **Environment**.

### Frontend (Vercel)
1. Import your frontend Next.js project into **Vercel**.
2. Under project settings, enter environment variable: `NEXT_PUBLIC_API_URL` pointing to your Render backend URL (e.g., `https://api-service.onrender.com/api`).
3. Deploy.

---

## Trade-offs & Future Improvements

### Trade-offs
* **Client-side State Syncing**: For simplicity, checking/unchecking packing items sends updates directly to the database. For heavy operations, debouncing or optimistic local updates could reduce Mongoose save operations.
* **JSON Strictness**: We configured Gemini's `responseMimeType` to `application/json` to guarantee strict JSON output. Under heavy load, API timeouts from external Google servers may occur; using standard fallback mock generators would increase fallback reliability.

### Future Improvements
* **Interactive Map Pinning**: Integrate Mapbox or Google Maps API to visualize daily activity routes.
* **Real-Time Weather Feeds**: Merge live OpenWeatherMap API details with Gemini's static seasonal advice to adjust packing suggestions on short-notice changes.
* **Offline Cache**: Store trip profiles using IndexDB or Service Workers to support offline dashboard access.
