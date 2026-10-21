<div align="center">

# DevCircle

### Find your people. Share your skills. Build something remarkable.

A developer networking platform for discovering like-minded builders, showcasing your tech stack, and growing your professional network through intentional connections.

<p>
  <a href="https://github.com/atishay5845/pair-up-dev"><img src="https://img.shields.io/badge/GitHub-pair--up--dev-181717?style=for-the-badge&logo=github" alt="GitHub repository"></a>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=111827" alt="React 19">
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB">
</p>
<p>
  <img src="https://img.shields.io/badge/Express.js-API-FFFFFF?style=flat-square&logo=express&logoColor=black" alt="Express">
  <img src="https://img.shields.io/badge/Redux_Toolkit-State_Management-764ABC?style=flat-square&logo=redux&logoColor=white" alt="Redux Toolkit">
  <img src="https://img.shields.io/badge/Vite-Frontend_Tooling-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
</p>

**Connect. Collaborate. Create.**

</div>

---

## ✨ What is DevCircle?

DevCircle (repository: **pair-up-dev**) helps developers find other people to learn with, collaborate with, and build projects alongside. Create a profile, highlight your skills, discover other developers, send connection requests, and manage the connections you make.

The interface is built around a dark, modern visual style with responsive layouts, profile cards, clear request states, and a dedicated space for your network.

## 🚀 Features

| Feature                         | What you can do                                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Account creation & login**    | Sign up and sign in with email and password.                                                                                    |
| **Cookie-based authentication** | Use authenticated endpoints with a JWT stored in an HTTP-only cookie.                                                           |
| **Developer profile**           | Showcase your name, photo, age, gender, bio, and skills.                                                                        |
| **Discover feed**               | Browse developer profiles while excluding your own profile and users already involved in a connection request.                  |
| **Paginated feed API**          | Request feed pages with `page` and `limit` query parameters; the API defaults to 10 profiles per page and caps the limit at 50. |
| **Connection requests**         | Express interest in developers or ignore a profile.                                                                             |
| **Request inbox**               | View incoming requests with sender profile details, then accept or reject them.                                                 |
| **Connections**                 | View the developers whose requests have been accepted.                                                                          |
| **Responsive UI**               | Navigate the experience across desktop and smaller screens.                                                                     |
| **Shared application state**    | Manage user, feed, requests, and connections through Redux Toolkit.                                                             |

## 🧰 Tech stack

### Frontend

- **React 19** — component-based user interface
- **Vite** — development server and production build
- **React Router** — client-side navigation
- **Redux Toolkit + React Redux** — application state management
- **Axios** — HTTP requests
- **Tailwind CSS + DaisyUI** — responsive styling and UI utilities

### Backend

- **Node.js + Express 5** — REST API
- **MongoDB + Mongoose** — persistence and data modelling
- **JWT + HTTP-only cookies** — authenticated sessions
- **bcrypt** — password hashing
- **cookie-parser + CORS** — cookie parsing and cross-origin requests
- **validator** — input validation

## 🗂️ Project structure

```text
pair-up-dev/
├── client/
│   ├── public/
│   └── src/
│       ├── utils/           # Redux store, slices, and API base URL
│       ├── App.jsx          # Routes and shared application layout
│       ├── Home.jsx         # Landing page
│       ├── Signup.jsx       # Account registration
│       ├── Login.jsx        # Sign in
│       ├── Profile.jsx      # Profile page
│       ├── EditProfile.jsx  # Profile editing form
│       ├── Feed.jsx         # Developer discovery feed
│       ├── UserCard.jsx     # Reusable developer card
│       ├── Requests.jsx     # Incoming connection requests
│       ├── Connections.jsx  # Accepted connections
│       ├── Navbar.jsx       # Main navigation
│       └── Footer.jsx       # Shared footer
│
└── server/
    └── src/
        ├── config/          # Environment and database setup
        ├── middlewares/     # Authentication middleware
        ├── models/          # User and connection-request schemas
        ├── routes/          # Auth, profile, request, and user APIs
        ├── utils/           # Validation helpers
        └── app.js           # Express application entry point
```

## ⚡ Run locally

### Prerequisites

- Node.js and npm
- A MongoDB database (local MongoDB or MongoDB Atlas)
- Git, if cloning the repository

### 1. Get the project

```bash
git clone https://github.com/atishay5845/pair-up-dev.git
cd pair-up-dev
```

If you downloaded the source as a ZIP, extract it and open a terminal in the project folder.

### 2. Configure the backend

```bash
cd server
npm install
```

Create a file named `.env` inside `server/`:

```env
MONGODB_URI=mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1h
PORT=5000
```

Replace `MONGODB_URI` with your actual MongoDB connection string and use a strong, private value for `JWT_SECRET`. Do not commit `.env` to Git.

Start the API:

```bash
npm start
```

The backend starts on `http://localhost:5000` by default and connects to MongoDB before listening for requests.

### 3. Configure and start the frontend

Open a **second terminal** from the project root:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

### 4. Try the main flow

1. Create an account on the sign-up page.
2. Log in with your credentials.
3. Complete or update your developer profile and skills.
4. Browse the feed and send a connection request to another developer.
5. Log in as the recipient to review the incoming request.
6. Accepted requests appear in the Connections page.

## 🔧 Local configuration notes

The current frontend API base URL is defined in `client/src/utils/constants.js`:

```js
export const BASE_URL = 'http://localhost:5000'
```

The backend currently allows the Vite development origin `http://localhost:5173` in `server/src/app.js`. If you use different local ports or deploy the app, update the API base URL and CORS origin to match your frontend and backend deployment. For production, use HTTPS and configure secure cookie settings and CORS intentionally.

The backend reads these environment variables in `server/src/config/env.js`:

| Variable         | Required           | Purpose                                                                                                                                                               |
| ---------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MONGODB_URI`    | Yes                | MongoDB connection string                                                                                                                                             |
| `JWT_SECRET`     | Yes                | Secret used to sign and verify JWTs                                                                                                                                   |
| `JWT_EXPIRES_IN` | No                 | JWT lifetime; defaults to `1h`                                                                                                                                        |
| `PORT`           | No                 | API port; defaults to `5000`                                                                                                                                          |
| `CORS_ORIGIN`    | Optional in config | Intended frontend origin setting; note that `app.js` currently uses a hard-coded local origin, so changing the variable alone does not change the active CORS origin. |

## 🔌 API overview

All routes are mounted at the server root. Authenticated routes require the login cookie.

| Method  | Endpoint                             | Purpose                                         | Auth required |
| ------- | ------------------------------------ | ----------------------------------------------- | :-----------: |
| `POST`  | `/signup`                            | Create a user account                           |      No       |
| `POST`  | `/login`                             | Authenticate and set the login cookie           |      No       |
| `POST`  | `/logout`                            | Clear the login cookie                          |      No       |
| `GET`   | `/profile/view`                      | Retrieve the current user's profile             |      Yes      |
| `PATCH` | `/profile/edit`                      | Update allowed profile fields                   |      Yes      |
| `GET`   | `/feed?page=1&limit=10`              | Retrieve a page of discoverable profiles        |      Yes      |
| `POST`  | `/request/send/:status/:toUserId`    | Send an `interested` or `ignore` request        |      Yes      |
| `GET`   | `/user/requests/received`            | List incoming requests with status `interested` |      Yes      |
| `POST`  | `/request/review/:status/:requestId` | Accept or reject an incoming request            |      Yes      |
| `GET`   | `/user/connections`                  | List accepted connections                       |      Yes      |

### Feed pagination example

```http
GET /feed?page=2&limit=10
```

- `page` is 1-based and defaults to `1`.
- `limit` defaults to `10` and is capped at `50`.
- The API returns the profiles in `data`.

### Connection request statuses

| Status       | Meaning                                                                    |
| ------------ | -------------------------------------------------------------------------- |
| `interested` | A connection request has been sent and is awaiting review.                 |
| `ignore`     | A profile was skipped/ignored.                                             |
| `accepted`   | The recipient accepted the request; the users appear in their connections. |
| `rejected`   | The recipient rejected the request.                                        |

## 🧪 Useful commands

### Frontend (`client/`)

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the Vite development server    |
| `npm run build`   | Create a production build            |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | Run Oxlint                           |

### Backend (`server/`)

| Command     | Description                     |
| ----------- | ------------------------------- |
| `npm start` | Start the Express API           |
| `npm test`  | Run Node's built-in test runner |

## 🛠️ Troubleshooting

**`Missing required environment variable: MONGODB_URI` or `JWT_SECRET`**  
Make sure `server/.env` exists, contains both variables, and that you start the backend from the `server/` directory.

**MongoDB connection fails**  
Check the connection string, network access rules for MongoDB Atlas, and database credentials.

**API requests return `401 Authentication required`**  
Log in again and confirm requests include cookies. The frontend uses credentialed requests; the backend must allow credentials and the exact frontend origin.

**CORS errors in the browser**  
Confirm `server/src/app.js` allows the origin serving the frontend. The current local defaults are Vite on port `5173` and the API on port `5000`.

**The frontend cannot reach the API**  
Check that the server is running and that `client/src/utils/constants.js` points to the correct API URL.

## 🔐 Security notes

- Passwords are hashed with `bcrypt` before being stored.
- Authenticated API routes use JWT-based authentication through an HTTP-only cookie.
- Keep `JWT_SECRET` and database credentials private; never commit them or put them in frontend code.
- For deployment, use HTTPS, review cookie settings, restrict CORS to trusted origins, and validate all user input on the server.

## 🗺️ Future ideas

Potential improvements for a future iteration include profile image uploads, richer search and filters, automated API tests, deployment-specific environment configuration, and more informative pagination metadata.

## 🤝 Contributing

Ideas, bug reports, and pull requests are welcome. For a contribution, create a focused branch, make the change, verify the client build and relevant backend behavior, and open a pull request with a clear description.

## 📄 License

The backend package declares the **ISC** license. If you intend to license the entire repository under a different or more specific arrangement, add a root-level `LICENSE` file and ensure it matches your intent.

---

<div align="center">

**Made for developers who believe the best things are built together.**

<a href="https://github.com/atishay5845/pair-up-dev">Explore the repository →</a>

</div>
