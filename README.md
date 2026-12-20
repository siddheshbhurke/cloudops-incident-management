# CloudOps – Incident Management Platform

A full-stack incident management platform built using the MERN stack. It provides role-based access, incident tracking, assignment workflows, lifecycle management, and dashboard visibility.

## Live Demo

| Component | Link |
|---|---|
| **Frontend Application** | [Open CloudOps](https://cloudops-incident-management.vercel.app/login) |
| **Backend API** | [Render API](https://cloudops-incident-management.onrender.com/) |
| **API Health Check** | [Check API Health](https://cloudops-incident-management.onrender.com/api/health) |
| **Source Code** | [GitHub Repository](https://github.com/siddheshbhurke/cloudops-incident-management) |

**Deployment Architecture:**
- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

*Note: The free Render backend may spin down after inactivity, so the first request after an idle period can take longer.*

## Features

- **Authentication:** Secure user registration and login using JWT.
- **Role-Based Access Control:** Separate Admin and Engineer permissions.
- **Incident Management:** Create, view, update, assign, and delete incidents.
- **Incident Lifecycle:** Track status, priority, resolution, reopening, and activity history.
- **Dashboard:** Centralized incident statistics and operational visibility.
- **User Management:** View users and manage incident assignments.
- **Concurrency Handling:** Protect incident updates against conflicting modifications.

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
| Hosting | Vercel, Render, MongoDB Atlas |
| Development | Git, GitHub, Code0 |

## Architecture

```mermaid
flowchart TD
    U[User] --> FE[React Frontend - Vercel]
    FE --> API[Express REST API - Render]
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

Create a `.env` file inside the `server/` directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

Keep actual credentials private. Never commit `.env` files or expose database credentials and JWT secrets.

For local frontend development, create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

For deployment, configure `VITE_API_URL` in Vercel:

```env
VITE_API_URL=https://cloudops-incident-management.onrender.com/api
```

Configure the backend environment variables in Render's dashboard. Set `NODE_ENV=production`, `MONGO_URI` to your MongoDB Atlas connection string, `JWT_SECRET` to a strong secret, and `CLIENT_URL` to the deployed frontend origin:

```text
https://cloudops-incident-management.vercel.app
```

Do not include `/login` or another route in `CLIENT_URL`.

## Running the Application

### Option 1: Single-Command Startup (Recommended)

The repository includes a PowerShell startup script named `run.ps1` in the project root. It launches the backend and frontend in separate PowerShell windows.

From the project root:

```powershell
.\run.ps1
```

If PowerShell blocks script execution:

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

### Option 2: Start Services Manually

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

The project includes an admin creation script. From the backend directory:

```powershell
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


<img width="2804" height="1606" alt="image" src="https://github.com/user-attachments/assets/353b9a2d-9622-4f38-825f-b9bc3a033714" />
<img width="2809" height="1576" alt="image" src="https://github.com/user-attachments/assets/9b487b78-3fea-4ba1-861a-704ddf5eee5b" />
<img width="2831" height="1426" alt="image" src="https://github.com/user-attachments/assets/7daa8aca-f8ef-492e-854e-cb5bb256bf34" />
<img width="2836" height="1596" alt="image" src="https://github.com/user-attachments/assets/c5c7ad8d-464d-49cc-b066-edbdafc3e556" />



Suggested screenshots include:

- Login page
- Dashboard
- Incident listing
- Incident creation
- Incident details
- Admin assignment workflow

## Code0-Assisted Development

Code0 was used as a development assistant during implementation. Key development activities included:

1. **Repository Analysis:** Understanding the project structure and implementation context.
2. **Incident API Development:** Implementing incident CRUD operations and API workflows.
3. **Lifecycle and Audit Workflows:** Supporting assignment, resolution, reopening, and activity tracking.
4. **Backend Testing:** Developing and validating API tests, including authorization and concurrency scenarios.
5. **Frontend Integration:** Supporting integration between React interfaces and backend APIs.

Generated and assisted changes were reviewed and validated as part of the development workflow.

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
