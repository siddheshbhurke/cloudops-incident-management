# CloudOps – Incident Management Platform

A full-stack incident management platform built using the MERN stack. It provides role-based access, incident tracking, assignment workflows, lifecycle management, and dashboard visibility.

## Features

- **Authentication:** Secure user registration and login using JWT.
- **Role-based access control:** Separate Admin and Engineer permissions.
- **Incident management:** Create, view, update, assign, and delete incidents.
- **Incident lifecycle:** Track status, priority, resolution, reopening, and activity history.
- **Dashboard:** Centralized incident statistics and operational visibility.
- **User management:** View users and manage incident assignments.
- **Concurrency handling:** Protect incident updates against conflicting modifications.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Security | Helmet, CORS |
| Backend Testing | Jest, Supertest, mongodb-memory-server |
| Frontend Testing | Vitest, React Testing Library |
| Development | Git, GitHub, Code0 |

## Architecture

```mermaid
flowchart TD
    U[User] --> FE[React Frontend]
    FE --> API[Express REST API]
    API --> AUTH[JWT Authentication]
    API --> RBAC[Role-Based Access Control]
    API --> CTRL[Controllers]
    CTRL --> DB[(MongoDB Atlas)]
    CTRL --> LOG[Incident Activity History]
```

## Project Structure

```text
frigga/
├── client/
│   ├── src/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── lib/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── tests/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── run.ps1
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB Atlas account or a compatible MongoDB instance
- Git
- Windows PowerShell (for the `run.ps1` startup script)

## Installation

Clone the repository:

```bash
git clone https://github.com/siddheshbhurke/cloudops-incident-management.git
cd cloudops-incident-management
```

Install backend dependencies:

```powershell
cd server
npm install
```

Install frontend dependencies:

```powershell
cd ..\client
npm install
```

Return to the project root:

```powershell
cd ..
```

## Environment Configuration

Create a `.env` file inside the `server/` directory.

Configure the required environment variables based on the backend configuration:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

Keep your actual credentials private. Never commit `.env` files or expose database credentials and JWT secrets.

If the frontend API URL needs to be configured separately, create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

### Option 1: Single-command startup (Recommended)

The repository includes a PowerShell startup script named `run.ps1` in the project root.

It launches the backend and frontend in separate PowerShell windows, allowing their logs to remain visible independently.

From the project root, execute:

```powershell
.\run.ps1
```

If PowerShell blocks script execution, use:

```powershell
powershell -ExecutionPolicy Bypass -File .\run.ps1
```

The script:
1. Checks that Node.js/npm is available.
2. Validates the `server/` and `client/` directories.
3. Checks that both packages define a `dev` script.
4. Starts the backend using `npm run dev`.
5. Starts the frontend using `npm run dev`.

Expected local addresses:

| Service | URL |
|---|---|
| Backend | `http://localhost:5000` |
| Frontend | `http://localhost:5173` (check the Vite terminal for the actual URL) |

**Prerequisite:** Run `npm install` in both `server/` and `client/` before using the startup script. Ensure the backend `.env` file is configured.

### Option 2: Start services manually

Backend:

```powershell
cd server
npm run dev
```

Frontend, in another terminal:

```powershell
cd client
npm run dev
```

## Initial Admin Setup

The project includes an admin creation script.

From the backend directory:

```powershell
cd server
node scripts/createAdmin.js
```

Follow the prompts to create the initial administrator account.

Public registration is intended for Engineer accounts; administrator creation should be handled through the controlled setup script.

## Testing

### Backend

```powershell
cd server
npm test
```

### Frontend

```powershell
cd client
npm test
npm run lint
npm run build
```

## Application Screenshots

Add actual application screenshots to `docs/screenshots/` and reference them here when available.

Suggested screenshots:

- Login page
- Dashboard
- Incident listing
- Incident creation
- Incident details
- Admin assignment workflow

## Code0-Assisted Development

Code0 was used as a development assistant during the implementation of the platform.

Key development activities included:

1. **Repository analysis:** Understanding the existing project structure and implementation context.
2. **Incident API development:** Implementing incident CRUD operations and API workflows.
3. **Lifecycle and audit workflows:** Supporting assignment, resolution, reopening, and activity tracking.
4. **Backend testing:** Developing and validating API tests, including authorization and concurrency scenarios.
5. **Frontend integration:** Supporting integration between React interfaces and backend APIs.

All generated and assisted changes were reviewed and validated as part of the development workflow.

## Security Considerations

- Passwords are hashed using bcryptjs.
- JWT-based authentication protects private routes.
- Role-based authorization controls access to operations.
- Request validation is implemented for relevant API inputs.
- Helmet and CORS are configured for API security.
- Environment secrets are kept outside version control.

## Future Enhancements

- Real-time incident updates using WebSockets.
- Email and notification integrations.
- Advanced analytics and reporting.
- Incident SLA monitoring and escalation.
- Docker-based deployment.
- CI/CD pipeline integration.

## License

No license has currently been specified for this repository.