# Full-Stack React + Express Development Instructions

This workspace contains a full-stack web application with:
- **Frontend**: React + Vite + TypeScript (port 5173)
- **Backend**: Node.js + Express + TypeScript (port 3001)

## Development Workflow

### Starting Development Servers
- Use `npm run dev` to start both frontend and backend simultaneously
- Individual servers: `npm run dev:frontend` or `npm run dev:backend`
- VS Code tasks are configured for easy access

### Project Structure
- `/frontend` - React application with Vite build tool
- `/backend` - Express server with TypeScript support
- Root workspace uses npm workspaces for dependency management

### Key Features
- Hot reload enabled for both frontend and backend
- CORS configured for cross-origin requests
- TypeScript support throughout the stack
- Production build scripts available

### Testing Connection
The frontend includes a "Test Backend Connection" button to verify API communication between services.
