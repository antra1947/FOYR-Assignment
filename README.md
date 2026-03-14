# File Explorer — Recursive Tree with Lazy Loading

A full-stack MEVN application built for the FOYR Full Stack Developer Intern assignment (Option 1).  
It demonstrates recursive Vue components, lazy-loaded folder expansion, and a clean REST API backed by MongoDB.

---

## Tech Stack

- **MongoDB** — Self-referencing document schema for file/folder hierarchy
- **Express.js** — REST API with lazy-loading endpoints
- **Vue.js 3** — Composition API, recursive components, reactive state
- **Node.js** — Runtime environment

---

## Features

- Recursive tree sidebar with expandable folders
- Lazy loading — children are fetched from the API only on first expand
- Real-time search across all files and folders
- File details modal with tabbed interface (Details / Preview / Activity)
- Download and Share actions
- Statistics dashboard (total files, folders, items)
- Responsive layout for all screen sizes

---

## Project Structure

```
backend/
  models/
    Item.js          # MongoDB schema — name, type, parentId (self-referencing)
  server.js          # Express API
  seed.js            # DB seeding script (50+ items)
  .env               # MongoDB connection string (create from .env.example)
  package.json

frontend/
  src/
    components/
      FileExplorer.vue   # Root tree container, handles search results
      TreeItem.vue       # Recursive tree node — lazy loads children on expand
    services/
      api.js             # Axios API layer
    App.vue              # Layout, file preview modal, search, stats
    main.js
  package.json

README.md
```

---

## Setup Instructions

### Prerequisites

- Node.js v14+
- MongoDB running locally (`mongod`) **or** a MongoDB Atlas connection string

---

### 1. Clone the repository

```bash
git clone https://github.com/antra1947/FOYR-Assignment.git
cd FOYR-Assignment
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/file-explorer
```

> For MongoDB Atlas, replace the URI with your Atlas connection string.

Seed the database with sample data (50+ items):

```bash
npm run seed
```

Start the backend server:

```bash
npm start
```

Backend runs at: `http://localhost:5000`

---

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint                    | Description                          |
|--------|-----------------------------|--------------------------------------|
| GET    | `/api/items`                | Fetch root-level items (parentId = null) |
| GET    | `/api/items/:id/children`   | Fetch direct children of a folder    |
| GET    | `/api/search?query=text`    | Search files and folders by name     |
| GET    | `/api/stats`                | Get total file and folder counts     |

---

## Data Flow — Frontend ↔ Backend
## Data Flow Between Vue Frontend and Node.js Backend

### Initial Load
`App.vue` mounts → calls `/api/stats` for the dashboard counters.  
`FileExplorer.vue` mounts → calls `GET /api/items` to fetch only root-level items (where `parentId = null`).

### Lazy Loading (Core Feature)
When a user clicks a folder in `TreeItem.vue`:
1. `isExpanded` toggles to `true`
2. If `hasLoadedChildren` is `false` (first time), it calls `GET /api/items/:id/children`
3. The response is stored in `childItems` ref and `hasLoadedChildren` is set to `true`
4. On subsequent clicks, the cached `childItems` is used — no extra API call

This means the entire tree is never fetched upfront. Only the paths the user navigates are loaded.

### Search
Debounced input (300ms) in `App.vue` calls `GET /api/search?query=...`.  
Results are passed as a prop to `FileExplorer.vue`, which renders a flat result list instead of the tree.

### File Preview
File clicks bubble up via `$emit('file-click', item)` through nested `TreeItem` components to `FileExplorer`, then up to `App.vue` via `file-selected` event. `App.vue` stores the selected file in a `ref` and renders the preview panel.

---

## Database Schema

```js
// Item.js
{
  name: String,          // "Resume.pdf" or "Documents"
  type: String,          // "file" | "folder"
  parentId: ObjectId,    // null for root items; references another Item._id
  size: String,          // e.g. "245 KB" (files only)
  extension: String,     // e.g. "pdf", "js", "vue" (files only)
  createdAt: Date,       // auto (timestamps: true)
  updatedAt: Date        // auto (timestamps: true)
}
```

Root items have `parentId: null`. All other items reference their parent folder's `_id`.  
The API filters by `parentId` to return only direct children — no recursive DB queries needed.

---

## Key Implementation Details

### Recursive Component Pattern
`TreeItem.vue` imports and renders itself for nested folders, enabling unlimited nesting depth with no changes to the component.

### State Management
Vue 3 Composition API only — `ref` and `computed`. No Pinia needed; state is component-local and flows via props/emits.

### Lazy Loading Guard
```js
if (isExpanded.value && !hasLoadedChildren.value) {
  // fetch children — only runs once per folder
}
```

### Debounced Search
Search input waits 300ms after the user stops typing before hitting the API, reducing unnecessary requests.



###Demo Video(Google Drive Link)

https://drive.google.com/file/d/1g-LK3auUX2651CvRbdfAwuAvuOT_KQra/view?usp=sharing







