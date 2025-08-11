#!/bin/bash

# Neo4j Container Management Script for Graphiti
# This script ensures only one Neo4j container is used with consistent naming

set -e

# Configuration
NEO4J_VERSION="5.26.2"
CONTAINER_NAME="neo4j-graphiti"
NEO4J_PASSWORD="password"
NEO4J_DATA_VOLUME="graphiti-neo4j-data"
NEO4J_LOGS_VOLUME="graphiti-neo4j-logs"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🐳 Neo4j Container Management for Graphiti${NC}"
echo "==========================================="

# Function to check if container exists
container_exists() {
    docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"
}

# Function to check if container is running
container_running() {
    docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"
}

# Function to cleanup old Neo4j images
cleanup_images() {
    echo -e "\n${YELLOW}🧹 Cleaning up old Neo4j images...${NC}"
    
    # Get list of Neo4j images except the one we want to keep
    OLD_IMAGES=$(docker images neo4j --format "{{.Repository}}:{{.Tag}}" | grep -v "${NEO4J_VERSION}" || true)
    
    if [ -z "$OLD_IMAGES" ]; then
        echo -e "${GREEN}✓ No old images to clean${NC}"
    else
        echo "Found old images to remove:"
        echo "$OLD_IMAGES"
        
        for IMAGE in $OLD_IMAGES; do
            echo -e "${YELLOW}  Removing $IMAGE...${NC}"
            docker rmi "$IMAGE" 2>/dev/null || echo "    (Image may be in use or already removed)"
        done
        
        echo -e "${GREEN}✓ Cleanup complete${NC}"
    fi
}

# Function to start Neo4j container
start_neo4j() {
    echo -e "\n${GREEN}🚀 Starting Neo4j container...${NC}"
    
    if container_exists; then
        if container_running; then
            echo -e "${GREEN}✓ Container '${CONTAINER_NAME}' is already running${NC}"
            echo "  URL: http://localhost:7474"
            echo "  Bolt: bolt://localhost:7687"
        else
            echo "Starting existing container..."
            docker start "${CONTAINER_NAME}"
            echo -e "${GREEN}✓ Container started${NC}"
        fi
    else
        echo "Creating new container..."
        docker run -d \
            --name "${CONTAINER_NAME}" \
            -p 7474:7474 \
            -p 7687:7687 \
            -v "${NEO4J_DATA_VOLUME}:/data" \
            -v "${NEO4J_LOGS_VOLUME}:/logs" \
            -e NEO4J_AUTH=neo4j/${NEO4J_PASSWORD} \
            -e NEO4J_PLUGINS='["apoc", "graph-data-science"]' \
            -e NEO4J_apoc_export_file_enabled=true \
            -e NEO4J_apoc_import_file_enabled=true \
            -e NEO4J_apoc_import_file_use__neo4j__config=true \
            -e NEO4J_dbms_security_procedures_unrestricted=apoc.\*,gds.\* \
            "neo4j:${NEO4J_VERSION}"
        
        echo -e "${GREEN}✓ Container created and started${NC}"
        echo ""
        echo "Neo4j is starting up. Access at:"
        echo "  Browser: http://localhost:7474"
        echo "  Bolt:    bolt://localhost:7687"
        echo "  User:    neo4j"
        echo "  Pass:    ${NEO4J_PASSWORD}"
    fi
}

# Function to stop Neo4j container
stop_neo4j() {
    echo -e "\n${YELLOW}⏹ Stopping Neo4j container...${NC}"
    
    if container_running; then
        docker stop "${CONTAINER_NAME}"
        echo -e "${GREEN}✓ Container stopped${NC}"
    else
        echo "Container is not running"
    fi
}

# Function to remove Neo4j container
remove_neo4j() {
    echo -e "\n${RED}🗑 Removing Neo4j container...${NC}"
    
    if container_exists; then
        if container_running; then
            echo "Stopping container first..."
            docker stop "${CONTAINER_NAME}"
        fi
        docker rm "${CONTAINER_NAME}"
        echo -e "${GREEN}✓ Container removed${NC}"
    else
        echo "Container does not exist"
    fi
}

# Function to show status
status() {
    echo -e "\n${GREEN}📊 Neo4j Status${NC}"
    echo "==============="
    
    if container_exists; then
        if container_running; then
            echo -e "Container: ${GREEN}Running${NC}"
            echo ""
            docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep "${CONTAINER_NAME}"
        else
            echo -e "Container: ${YELLOW}Stopped${NC}"
        fi
    else
        echo -e "Container: ${RED}Not created${NC}"
    fi
    
    echo ""
    echo "Docker Images:"
    docker images neo4j --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
}

# Function to reset (remove container and volumes)
reset() {
    echo -e "\n${RED}⚠️  WARNING: This will remove the container and all data!${NC}"
    read -p "Are you sure? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        remove_neo4j
        echo "Removing volumes..."
        docker volume rm "${NEO4J_DATA_VOLUME}" 2>/dev/null || true
        docker volume rm "${NEO4J_LOGS_VOLUME}" 2>/dev/null || true
        echo -e "${GREEN}✓ Reset complete${NC}"
    else
        echo "Reset cancelled"
    fi
}

# Main command handling
case "${1:-}" in
    start)
        start_neo4j
        ;;
    stop)
        stop_neo4j
        ;;
    restart)
        stop_neo4j
        start_neo4j
        ;;
    status)
        status
        ;;
    cleanup)
        cleanup_images
        ;;
    remove)
        remove_neo4j
        ;;
    reset)
        reset
        ;;
    *)
        echo "Usage: $0 {start|stop|restart|status|cleanup|remove|reset}"
        echo ""
        echo "Commands:"
        echo "  start    - Start Neo4j container (creates if needed)"
        echo "  stop     - Stop Neo4j container"
        echo "  restart  - Restart Neo4j container"
        echo "  status   - Show container and image status"
        echo "  cleanup  - Remove old Neo4j images"
        echo "  remove   - Remove container (keeps data)"
        echo "  reset    - Remove container and all data"
        echo ""
        echo "Configuration:"
        echo "  Container: ${CONTAINER_NAME}"
        echo "  Version:   ${NEO4J_VERSION}"
        echo "  Port:      7474 (HTTP), 7687 (Bolt)"
        exit 1
        ;;
esac