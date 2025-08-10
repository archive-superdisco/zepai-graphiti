#!/bin/bash

# Start MCP Servers - Unified startup script for Graphiti + Magic MCP integration
# This script starts both the Graphiti knowledge graph server and prepares Magic MCP

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
GRAPHITI_PORT=8000
GRAPHITI_DIR="graphiti/mcp_server"
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo -e "${BLUE}🚀 Starting Graphiti + Magic MCP Integration${NC}"
echo "================================================="

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo -e "${YELLOW}⚠️  Port $1 is already in use${NC}"
        return 1
    else
        return 0
    fi
}

# Function to check prerequisites
check_prerequisites() {
    echo -e "${BLUE}🔍 Checking prerequisites...${NC}"
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker is not installed${NC}"
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        echo -e "${RED}❌ Docker Compose is not installed${NC}"
        exit 1
    fi
    
    # Check Node.js (for Magic MCP)
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js is not installed (required for Magic MCP)${NC}"
        exit 1
    fi
    
    # Check npx
    if ! command -v npx &> /dev/null; then
        echo -e "${RED}❌ npx is not installed${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ All prerequisites satisfied${NC}"
}

# Function to start Graphiti MCP Server
start_graphiti_server() {
    echo -e "${BLUE}🧠 Starting Graphiti MCP Server...${NC}"
    
    cd "$PROJECT_ROOT/$GRAPHITI_DIR"
    
    # Check if .env file exists
    if [ ! -f .env ]; then
        echo -e "${YELLOW}⚠️  No .env file found. Creating from example...${NC}"
        if [ -f .env.example ]; then
            cp .env.example .env
            echo -e "${YELLOW}📝 Please edit .env file with your OpenAI API key${NC}"
        fi
    fi
    
    # Start with Docker Compose
    if command -v docker-compose &> /dev/null; then
        docker-compose up -d
    else
        docker compose up -d
    fi
    
    # Wait for service to be ready
    echo -e "${YELLOW}⏳ Waiting for Graphiti server to start...${NC}"
    for i in {1..30}; do
        if curl -s http://localhost:$GRAPHITI_PORT/sse >/dev/null 2>&1; then
            echo -e "${GREEN}✅ Graphiti MCP Server is ready at http://localhost:$GRAPHITI_PORT/sse${NC}"
            break
        fi
        sleep 2
        if [ $i -eq 30 ]; then
            echo -e "${RED}❌ Graphiti server failed to start within 60 seconds${NC}"
            exit 1
        fi
    done
    
    cd "$PROJECT_ROOT"
}

# Function to verify Magic MCP setup
verify_magic_mcp() {
    echo -e "${BLUE}✨ Verifying Magic MCP setup...${NC}"
    
    # Test if Magic MCP can be downloaded
    if npx -y @21st-dev/magic@latest --version >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Magic MCP is ready${NC}"
    else
        echo -e "${YELLOW}⏳ Pre-downloading Magic MCP...${NC}"
        npx -y @21st-dev/magic@latest --help >/dev/null || {
            echo -e "${RED}❌ Failed to download Magic MCP${NC}"
            exit 1
        }
        echo -e "${GREEN}✅ Magic MCP downloaded successfully${NC}"
    fi
}

# Function to display connection info
show_connection_info() {
    echo ""
    echo -e "${GREEN}🎉 MCP Servers are ready!${NC}"
    echo "=================================="
    echo ""
    echo -e "${BLUE}📋 Available Configurations:${NC}"
    echo "• Cursor: Use mcp_configs/cursor_mcp.json"
    echo "• Claude Desktop: Use mcp_configs/claude_desktop_config.json" 
    echo "• VS Code/Cline: Use mcp_configs/vscode_settings.json"
    echo "• Claude Code: Use mcp_configs/claude_code_mcp.json"
    echo ""
    echo -e "${BLUE}🔗 Connection Details:${NC}"
    echo "• Graphiti MCP (SSE): http://localhost:$GRAPHITI_PORT/sse"
    echo "• Magic MCP: Managed by IDE (npx @21st-dev/magic@latest)"
    echo ""
    echo -e "${BLUE}🛠️  Claude Code Usage:${NC}"
    echo "claude --mcp-config mcp_configs/claude_code_mcp.json"
    echo ""
    echo -e "${YELLOW}💡 Next Steps:${NC}"
    echo "1. Copy appropriate config to your IDE's MCP configuration"
    echo "2. Restart your IDE"
    echo "3. Test with: ./scripts/test_mcp_integration.sh"
}

# Main execution
main() {
    check_prerequisites
    
    if ! check_port $GRAPHITI_PORT; then
        echo -e "${GREEN}✅ Graphiti server appears to already be running${NC}"
    else
        start_graphiti_server
    fi
    
    verify_magic_mcp
    show_connection_info
}

# Handle script arguments
case "${1:-}" in
    --stop)
        echo -e "${YELLOW}🛑 Stopping MCP servers...${NC}"
        cd "$PROJECT_ROOT/$GRAPHITI_DIR"
        if command -v docker-compose &> /dev/null; then
            docker-compose down
        else
            docker compose down
        fi
        echo -e "${GREEN}✅ Servers stopped${NC}"
        exit 0
        ;;
    --status)
        echo -e "${BLUE}📊 Checking MCP server status...${NC}"
        if check_port $GRAPHITI_PORT; then
            echo -e "${RED}❌ Graphiti server is not running${NC}"
        else
            echo -e "${GREEN}✅ Graphiti server is running${NC}"
        fi
        
        if npx -y @21st-dev/magic@latest --version >/dev/null 2>&1; then
            echo -e "${GREEN}✅ Magic MCP is available${NC}"
        else
            echo -e "${RED}❌ Magic MCP is not available${NC}"
        fi
        exit 0
        ;;
    --help|-h)
        echo "Usage: $0 [OPTIONS]"
        echo ""
        echo "Options:"
        echo "  --stop    Stop all MCP servers"
        echo "  --status  Check server status"
        echo "  --help    Show this help message"
        echo ""
        echo "Default: Start all MCP servers"
        exit 0
        ;;
    *)
        main
        ;;
esac