# PashuMitra AI - Backend Server

This is the production-ready Node.js & Express backend for **PashuMitra AI**, implemented with TypeScript and following the MVC architecture.

## Folder Structure
```
server/
├── dist/                # Compiled JavaScript code (generated on npm run build)
├── src/
│   ├── config/          # Environment configuration loader
│   ├── controllers/     # Controller layer (handles request & responses)
│   ├── routes/          # Routing layer (endpoints definition)
│   ├── services/        # Service layer (business logic)
│   ├── app.ts           # Express application configuration
│   └── server.ts        # Server entry point
├── .env                 # Local environment variables
├── package.json         # Dependencies and scripts
└── tsconfig.json        # TypeScript configuration
```

## Setup & Getting Started

### 1. Installation
To install the dependencies, navigate to the `server/` directory and run:
```bash
npm install
```

### 2. Environment Configuration
Create or configure the `.env` file in the root of the `server/` folder:
```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
```

### 3. Run in Development Mode
To start the server with hot-reloading (via `ts-node-dev`), run:
```bash
npm run dev
```
The server will be running at `http://localhost:5000/`.

### 4. Build and Run in Production Mode
To build the TypeScript project into JavaScript and start the server:
```bash
# Build the project
npm run build

# Start the compiled server
npm run start
```

## API Endpoints

### 1. Health Check
- **Endpoint**: `GET /health`
- **Response**:
  ```json
  {
    "status": "ok",
    "timestamp": "2026-06-24T18:15:33+05:30"
  }
  ```

### 2. Chat Assistant
- **Endpoint**: `POST /api/chat`
- **Content-Type**: `application/json`
- **Request Body**:
  ```json
  {
    "message": "My cow is not eating"
  }
  ```
- **Response Body**:
  ```json
  {
    "reply": "Hello Farmer"
  }
  ```
