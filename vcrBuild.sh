#!/bin/bash
set -e

export VITE_VONAGE_API_KEY='ae8d8d83-43dc-4733-9576-59189d8e98b5'

echo "Cleaning up lock files and node_modules..."
rm -rf node_modules package-lock.json
rm -rf frontend/node_modules frontend/package-lock.json
rm -rf backend/node_modules backend/package-lock.json

echo "Installing root dependencies..."
npm install

echo "Installing frontend dependencies (including devDependencies)..."
cd frontend && npm install --include=dev && cd ..

echo "Installing backend dependencies (including devDependencies)..."
cd backend && npm install --include=dev && cd ..

echo "Building frontend..."
npm run build:frontend

echo "Building backend..."
npm run build:backend

echo "Cleaning up node_modules to reduce size..."
cd frontend && rm -rf node_modules && cd ..
cd backend && rm -rf node_modules && cd ..

echo "Installing production dependencies only..."
cd backend && npm install --production && cd ..

echo "Build completed successfully!"
