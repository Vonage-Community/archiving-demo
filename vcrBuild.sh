#!/bin/bash
set -e

echo "Cleaning up lock files and node_modules..."
rm -rf backend/node_modules backend/package-lock.json

echo "Installing backend dependencies (including devDependencies)..."
cd backend && npm install --include=dev && cd ..

echo "Building backend..."
npm run build:backend

echo "Cleaning up node_modules to reduce size..."
cd backend && rm -rf node_modules && cd ..

echo "Installing production dependencies only..."
cd backend && npm install --production && cd ..

echo "Build completed successfully!"
