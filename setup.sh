#!/bin/bash

# Momentum - Fresh Setup Script
# This script sets up the entire Momentum project from scratch
# Run this when setting up on a new machine or after a complete reset

set -e  # Exit on any error

echo "🚀 Starting Momentum Fresh Setup..."
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Get the project root directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# Step 0: Run clean.sh first to ensure a fresh start
echo -e "${BLUE}🧹 Step 0: Running Cleanup Script${NC}"
echo "Cleaning up any existing containers, volumes, and generated files..."
if [ -f "$SCRIPT_DIR/clean.sh" ]; then
    bash "$SCRIPT_DIR/clean.sh" --auto
    echo -e "${GREEN}✓ Cleanup completed${NC}"
    echo ""
else
    echo -e "${YELLOW}⚠ clean.sh not found, skipping cleanup${NC}"
    echo ""
fi

# Load .env file if it exists
if [ -f "$SCRIPT_DIR/.env" ]; then
    echo "Loading environment variables from .env file..."
    # Export variables from .env file, ignoring comments and empty lines
    set -a  # Automatically export all variables
    # Use a temporary file to filter comments and empty lines, then source it
    grep -v '^[[:space:]]*#' "$SCRIPT_DIR/.env" | grep -v '^[[:space:]]*$' > "$SCRIPT_DIR/.env.tmp" 2>/dev/null || true
    if [ -f "$SCRIPT_DIR/.env.tmp" ] && [ -s "$SCRIPT_DIR/.env.tmp" ]; then
        source "$SCRIPT_DIR/.env.tmp"
        rm -f "$SCRIPT_DIR/.env.tmp"
    fi
    set +a  # Stop automatically exporting
    echo -e "${GREEN}✓ Environment variables loaded from .env${NC}"
else
    echo -e "${YELLOW}⚠ .env file not found, using defaults${NC}"
fi

# Base host for all local HTTP checks/URLs.
# Can be overridden by exporting BASE_HOST before running this script.
# This will use BASE_HOST from .env if loaded, otherwise default to http://localhost
BASE_HOST="${BASE_HOST:-http://localhost}"

echo -e "${BLUE}🐳 Step 1: Starting Docker Containers${NC}"
cd "$SCRIPT_DIR"
echo "Starting all services with docker compose..."
echo "  • This will automatically install Python requirements for momentum-ai"
echo "  • Database will be created and initialized"
echo "  • Backend and client may exit initially (will be fixed after installing dependencies)"
docker compose up -d

echo ""
echo -e "${YELLOW}⏳ Waiting for containers to initialize...${NC}"
sleep 3

echo ""
echo -e "${BLUE}📦 Step 2: Installing Backend Dependencies${NC}"
echo "Installing npm packages inside backend container..."

# Backend container may have exited because npm run build failed (no node_modules yet)
# Start a temporary container to install dependencies
echo "Starting temporary container to install dependencies..."
docker compose run --rm -d --name backend-install backend sh -c "tail -f /dev/null" 2>/dev/null || \
docker run -d --name backend-install --network momentum-network \
    -v "$SCRIPT_DIR/backend:/app" \
    -v "$SCRIPT_DIR/backend/node_modules:/app/node_modules" \
    -w /app node:20 sh -c "tail -f /dev/null"

sleep 3

# Install dependencies
if docker exec backend-install sh -c "cd /app && npm install"; then
    echo -e "${GREEN}✓ Backend dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠ Installation had issues, but continuing...${NC}"
fi

# Clean up temp container
docker stop backend-install 2>/dev/null || true
docker rm backend-install 2>/dev/null || true

echo ""
echo -e "${BLUE}📦 Step 3: Installing Client Dependencies${NC}"
echo "Installing npm packages inside client container..."

# Client container may have exited because npm run dev failed (no node_modules yet)
# Start a temporary container to install dependencies
echo "Starting temporary container to install dependencies..."
docker compose run --rm -d --name client-install client sh -c "tail -f /dev/null" 2>/dev/null || \
docker run -d --name client-install --network momentum-network \
    -v "$SCRIPT_DIR/client:/app" \
    -v "$SCRIPT_DIR/client/node_modules:/app/node_modules" \
    -w /app node:20-alpine sh -c "tail -f /dev/null"

sleep 3

# Install dependencies
if docker exec client-install sh -c "cd /app && npm install"; then
    echo -e "${GREEN}✓ Client dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠ Installation had issues, but continuing...${NC}"
fi

# Clean up temp container
docker stop client-install 2>/dev/null || true
docker rm client-install 2>/dev/null || true

echo ""
echo -e "${BLUE}🔧 Step 4: Generating Prisma Client${NC}"
echo "Generating Prisma Client with linux-musl support inside backend container..."
# Ensure backend is running
if ! docker ps --format "{{.Names}}" | grep -q "^backend$"; then
    docker start backend
    sleep 2
fi
docker exec backend sh -c "cd /app && npx prisma generate"
echo -e "${GREEN}✓ Prisma Client generated${NC}"

echo ""
echo -e "${BLUE}🔄 Step 5: Restarting Containers with Real Commands${NC}"
echo "Restarting containers to run with actual application commands..."
docker compose restart backend client

echo ""
echo -e "${YELLOW}⏳ Waiting for services to be ready...${NC}"
echo "Waiting for database to be ready..."
# Wait for database to be ready (max 30 seconds)
for i in {1..30}; do
    if docker exec db pg_isready -U momentum > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Database is ready${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${YELLOW}⚠ Database took longer than expected to start${NC}"
    else
        sleep 1
    fi
done

# Wait a bit more for backend to build and start
echo "Waiting for backend to build and start..."
sleep 20

echo ""
echo -e "${BLUE}🗄️  Step 6: Running Database Migrations${NC}"
echo "Connecting to database and applying Prisma migrations..."

# Ensure backend container is running
if ! docker ps --format "{{.Names}}" | grep -q "^backend$"; then
    echo "Starting backend container..."
    docker start backend
    sleep 5
fi

# Run migrations with proper error handling
MIGRATE_OUTPUT=$(docker exec backend npx prisma migrate deploy 2>&1)
MIGRATE_EXIT_CODE=$?

if [ $MIGRATE_EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}✓ Database migrations applied successfully${NC}"
    # Check if there were pending migrations
    if echo "$MIGRATE_OUTPUT" | grep -q "No pending migrations"; then
        echo "  (All migrations were already applied)"
    fi
else
    echo -e "${RED}✗ Migrations failed with exit code $MIGRATE_EXIT_CODE${NC}"
    echo "Error output:"
    echo "$MIGRATE_OUTPUT" | tail -20
    echo ""
    echo -e "${YELLOW}⚠ You can try running migrations manually:${NC}"
    echo "  docker exec backend npx prisma migrate deploy"
fi

echo ""
echo -e "${BLUE}🌱 Step 7: Seeding Database with Bangladeshi Context Data${NC}"
echo "Running Prisma seed to populate sample users..."

# Ensure backend container is running
if ! docker ps --format "{{.Names}}" | grep -q "^backend$"; then
    echo "Starting backend container..."
    docker compose up -d backend
    sleep 5
fi

# Wait for backend to be ready (check if node_modules exists and backend is responsive)
echo "Waiting for backend to be ready..."
for i in {1..30}; do
    if docker exec backend sh -c "test -d /app/node_modules && test -f /app/node_modules/.bin/ts-node" 2>/dev/null; then
        echo -e "${GREEN}✓ Backend is ready${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${YELLOW}⚠ Backend took longer than expected to be ready${NC}"
    else
        sleep 1
    fi
done

# Ensure backend container is running before seeding
if ! docker ps --format "{{.Names}}" | grep -q "^backend$"; then
    echo "Starting backend container for seeding..."
    docker compose up -d backend
    sleep 5
fi

# Wait for backend to be ready (check if it's actually running and responsive)
echo "Waiting for backend container to be ready..."
for i in {1..30}; do
    if docker exec backend sh -c "test -d /app/node_modules && test -f /app/node_modules/.bin/ts-node" 2>/dev/null; then
        echo -e "${GREEN}✓ Backend container is ready${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${YELLOW}⚠ Backend container took longer than expected to be ready${NC}"
    else
        sleep 1
    fi
done

# Run the seed command with proper error handling
echo "Running seed command..."
SEED_OUTPUT=$(docker exec backend npx prisma db seed 2>&1)
SEED_EXIT_CODE=$?

if [ $SEED_EXIT_CODE -eq 0 ]; then
    echo -e "${GREEN}✓ Database seeded successfully with Bangladeshi context data${NC}"
    # Show summary if available
    echo "$SEED_OUTPUT" | grep -E "(Total users created|Database seed completed)" || true
else
    echo -e "${RED}✗ Seed failed with exit code $SEED_EXIT_CODE${NC}"
    echo "Error output:"
    echo "$SEED_OUTPUT" | tail -20
    echo ""
    echo -e "${YELLOW}⚠ You can try running the seed manually:${NC}"
    echo "  docker exec backend npx prisma db seed"
fi

echo ""
echo -e "${BLUE}📋 Step 8: Waiting for All Services to Be Ready${NC}"
echo "This may take a few minutes, especially for the AI service which needs to install Python packages..."
echo ""

# Function to wait for a service with timeout
wait_for_service() {
    local service_name=$1
    local check_command=$2
    local max_attempts=$3
    local attempt=1
    
    echo -n "Waiting for $service_name to be ready"
    while [ $attempt -le $max_attempts ]; do
        if eval "$check_command" > /dev/null 2>&1; then
            echo ""
            echo -e "${GREEN}✓ $service_name is ready${NC}"
            return 0
        fi
        echo -n "."
        sleep 2
        attempt=$((attempt + 1))
    done
    echo ""
    echo -e "${RED}✗ $service_name failed to start after $((max_attempts * 2)) seconds${NC}"
    return 1
}

# Wait for database (usually fast, 30 seconds max)
echo "Checking database..."
if wait_for_service "Database" "docker exec db pg_isready -U momentum" 15; then
    DB_READY=true
else
    DB_READY=false
fi

# Wait for backend (usually fast, 60 seconds max)
echo "Checking backend..."
if wait_for_service "Backend" "curl -sS $BASE_HOST:5000/api/health" 30; then
    BACKEND_READY=true
else
    BACKEND_READY=false
fi

# Wait for client (usually fast, 60 seconds max)
echo "Checking client..."
if wait_for_service "Client" "curl -sS $BASE_HOST:3000" 30; then
    CLIENT_READY=true
else
    CLIENT_READY=false
fi

# Wait for momentum-ai (can take 5-10 minutes for first install, 300 seconds = 5 minutes max wait)
echo "Checking Momentum AI service..."
echo -e "${YELLOW}  Note: AI service may take 5-10 minutes on first run to install Python packages${NC}"
if wait_for_service "Momentum AI" "curl -sS $BASE_HOST:8001/health" 150; then
    AI_READY=true
else
    AI_READY=false
    echo -e "${YELLOW}⚠ AI service is still installing. You can check progress with: docker compose logs -f momentum-ai${NC}"
fi

echo ""
echo -e "${BLUE}📊 Service Status Summary${NC}"

# Display status for each service
if [ "$DB_READY" = true ]; then
    echo -e "${GREEN}✓ Database is running on $BASE_HOST:5432${NC}"
else
    echo -e "${RED}✗ Database is not ready${NC}"
fi

if [ "$BACKEND_READY" = true ]; then
    echo -e "${GREEN}✓ Backend is running on $BASE_HOST:5000${NC}"
else
    echo -e "${RED}✗ Backend is not ready${NC}"
fi

if [ "$CLIENT_READY" = true ]; then
    echo -e "${GREEN}✓ Client is running on $BASE_HOST:3000${NC}"
else
    echo -e "${RED}✗ Client is not ready${NC}"
fi

if [ "$AI_READY" = true ]; then
    echo -e "${GREEN}✓ Momentum AI is running on $BASE_HOST:8001${NC}"
else
    echo -e "${YELLOW}⚠ Momentum AI is still installing or not ready${NC}"
    echo -e "${YELLOW}   Check progress: docker compose logs -f momentum-ai${NC}"
fi

echo ""

# Only show completion if all critical services are ready
if [ "$DB_READY" = true ] && [ "$BACKEND_READY" = true ] && [ "$CLIENT_READY" = true ]; then
    if [ "$AI_READY" = true ]; then
        echo -e "${GREEN}🎉 Setup Complete! All services are running.${NC}"
    else
        echo -e "${YELLOW}🎉 Setup Mostly Complete!${NC}"
        echo -e "${YELLOW}   Most services are ready, but AI service is still installing.${NC}"
        echo -e "${YELLOW}   You can use the app now, but AI features will be available once installation completes.${NC}"
    fi
else
    echo -e "${RED}⚠ Setup incomplete. Some critical services failed to start.${NC}"
    echo -e "${YELLOW}   Please check the logs: docker compose logs${NC}"
    exit 1
fi

echo ""
echo "Services are ready. You can access:"
echo "  • Frontend:    $BASE_HOST:3000"
echo "  • Backend API: $BASE_HOST:5000/api"
if [ "$AI_READY" = true ]; then
    echo "  • AI Service:  $BASE_HOST:8001"
else
    echo "  • AI Service:  $BASE_HOST:8001 (still installing...)"
fi
echo "  • Prisma Studio: $BASE_HOST:5555"
echo ""
echo "To view logs:"
echo "  docker compose logs -f"
echo ""
echo "To view AI service installation progress:"
echo "  docker compose logs -f momentum-ai"
echo ""
echo "To stop all services:"
echo "  docker compose down"
echo ""
echo "To restart services:"
echo "  docker compose restart"
echo ""

