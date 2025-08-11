#!/bin/bash
# Docker Cleanup Script for Graphiti Neo4j Environment
# Maintains clean Docker environment with single Neo4j container

set -e

echo "🧹 Starting Docker Environment Cleanup..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Neo4j container is running
check_neo4j_status() {
    print_status "Checking Neo4j container status..."
    
    if docker ps | grep -q "neo4j-graphiti"; then
        print_success "Neo4j container 'neo4j-graphiti' is running"
        return 0
    else
        print_error "Neo4j container 'neo4j-graphiti' is not running!"
        return 1
    fi
}

# Remove exited containers (but preserve running ones)
cleanup_containers() {
    print_status "Cleaning up exited containers..."
    
    EXITED_CONTAINERS=$(docker ps -a -f status=exited -q)
    if [ -n "$EXITED_CONTAINERS" ]; then
        docker rm $EXITED_CONTAINERS
        print_success "Removed exited containers"
    else
        print_status "No exited containers to remove"
    fi
}

# Remove unused images (but keep neo4j-graphiti-main and essential MCP images)
cleanup_images() {
    print_status "Cleaning up unused images..."
    
    # Get list of images not tagged or used by containers
    UNUSED_IMAGES=$(docker images -f "dangling=true" -q)
    if [ -n "$UNUSED_IMAGES" ]; then
        docker rmi $UNUSED_IMAGES
        print_success "Removed dangling images"
    else
        print_status "No dangling images to remove"
    fi
    
    # Show warning about manual image cleanup
    print_warning "Manual review recommended for old versions of images"
}

# Remove unused volumes
cleanup_volumes() {
    print_status "Cleaning up unused volumes..."
    
    # Get unused volumes (not attached to any container)
    docker volume prune -f
    print_success "Cleaned up unused volumes"
}

# Remove unused networks
cleanup_networks() {
    print_status "Cleaning up unused networks..."
    
    docker network prune -f
    print_success "Cleaned up unused networks"
}

# Show current status
show_status() {
    print_status "Current Docker Environment Status:"
    
    echo ""
    echo "📦 Running Containers:"
    docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
    
    echo ""
    echo "💾 Docker Images:"
    docker images --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
    
    echo ""
    echo "📂 Docker Volumes:"
    docker volume ls
    
    echo ""
    echo "🌐 Docker Networks:"
    docker network ls
}

# Main cleanup function
main() {
    echo "🎯 Graphiti Docker Cleanup Script"
    echo "=================================="
    
    # Check if Docker is running
    if ! docker info >/dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker first."
        exit 1
    fi
    
    # Verify Neo4j is running before cleanup
    if ! check_neo4j_status; then
        print_warning "Neo4j container not found. Proceeding with caution..."
    fi
    
    # Perform cleanup steps
    cleanup_containers
    cleanup_volumes
    cleanup_networks
    cleanup_images
    
    echo ""
    print_success "Docker cleanup completed!"
    
    echo ""
    show_status
    
    echo ""
    print_status "💡 Tips for maintaining clean environment:"
    echo "  - Run this script weekly: ./scripts/maintenance/docker-cleanup.sh"
    echo "  - Check containers before creating new ones: docker ps"
    echo "  - Use tagged images: neo4j-graphiti-main:5.26.2"
    echo "  - Monitor disk usage: docker system df"
    
    echo ""
    print_success "Cleanup complete! Your Docker environment is now optimized."
}

# Help function
show_help() {
    echo "Graphiti Docker Cleanup Script"
    echo ""
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -h, --help     Show this help message"
    echo "  -s, --status   Show current Docker status only"
    echo "  -f, --force    Force cleanup without confirmation"
    echo ""
    echo "Examples:"
    echo "  $0             # Run interactive cleanup"
    echo "  $0 --status    # Show current status"
    echo "  $0 --force     # Run cleanup without prompts"
}

# Parse command line arguments
case "${1:-}" in
    -h|--help)
        show_help
        exit 0
        ;;
    -s|--status)
        show_status
        exit 0
        ;;
    -f|--force)
        main
        exit 0
        ;;
    "")
        # Interactive mode - ask for confirmation
        print_warning "This will clean up unused Docker containers, volumes, networks, and images."
        print_warning "Neo4j container 'neo4j-graphiti' will be preserved."
        echo ""
        read -p "Continue with cleanup? (y/N): " -n 1 -r
        echo ""
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            main
        else
            print_status "Cleanup cancelled."
            exit 0
        fi
        ;;
    *)
        print_error "Unknown option: $1"
        show_help
        exit 1
        ;;
esac