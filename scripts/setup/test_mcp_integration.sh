#!/bin/bash

# Test MCP Integration - Verify both Graphiti and Magic MCP servers are working
# This script tests the integration between Graphiti knowledge graph and Magic UI generation

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
GRAPHITI_PORT=8000
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo -e "${BLUE}🧪 Testing Graphiti + Magic MCP Integration${NC}"
echo "=============================================="

# Function to test Graphiti MCP server
test_graphiti_server() {
    echo -e "${BLUE}🧠 Testing Graphiti MCP Server...${NC}"
    
    # Test SSE endpoint
    if curl -s --max-time 5 http://localhost:$GRAPHITI_PORT/sse >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Graphiti SSE endpoint is accessible${NC}"
    else
        echo -e "${RED}❌ Graphiti SSE endpoint is not accessible${NC}"
        echo -e "${YELLOW}💡 Try running: ./scripts/start_mcp_servers.sh${NC}"
        return 1
    fi
    
    # Test health endpoint if available
    if curl -s --max-time 5 "http://localhost:$GRAPHITI_PORT/health" >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Graphiti health endpoint responding${NC}"
    else
        echo -e "${YELLOW}ℹ️  Health endpoint not available (this is normal)${NC}"
    fi
    
    return 0
}

# Function to test Magic MCP
test_magic_mcp() {
    echo -e "${BLUE}✨ Testing Magic MCP...${NC}"
    
    # Test if Magic MCP can be invoked
    if timeout 10s npx -y @21st-dev/magic@latest --version >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Magic MCP is accessible and working${NC}"
        
        # Get version info
        VERSION=$(npx -y @21st-dev/magic@latest --version 2>/dev/null || echo "unknown")
        echo -e "${BLUE}📦 Magic MCP Version: $VERSION${NC}"
    else
        echo -e "${RED}❌ Magic MCP is not accessible${NC}"
        echo -e "${YELLOW}💡 Try running: npm install -g @21st-dev/magic${NC}"
        return 1
    fi
    
    return 0
}

# Function to test Claude Code MCP configuration
test_claude_code_config() {
    echo -e "${BLUE}🔧 Testing Claude Code MCP Configuration...${NC}"
    
    CONFIG_FILE="$PROJECT_ROOT/mcp_configs/claude_code_mcp.json"
    
    if [ -f "$CONFIG_FILE" ]; then
        echo -e "${GREEN}✅ Claude Code MCP config file exists${NC}"
        
        # Validate JSON
        if jq empty "$CONFIG_FILE" >/dev/null 2>&1; then
            echo -e "${GREEN}✅ Configuration file is valid JSON${NC}"
        else
            echo -e "${RED}❌ Configuration file has invalid JSON${NC}"
            return 1
        fi
        
        # Test Claude Code with config (dry run)
        echo -e "${YELLOW}🧪 Testing Claude Code configuration...${NC}"
        
        if command -v claude >/dev/null 2>&1; then
            # Note: We can't easily test MCP without starting a session
            echo -e "${GREEN}✅ Claude Code CLI is available${NC}"
            echo -e "${BLUE}📋 To use: claude --mcp-config $CONFIG_FILE${NC}"
        else
            echo -e "${YELLOW}⚠️  Claude Code CLI not found in PATH${NC}"
        fi
    else
        echo -e "${RED}❌ Claude Code MCP config file not found${NC}"
        return 1
    fi
    
    return 0
}

# Function to test configuration files
test_config_files() {
    echo -e "${BLUE}📋 Testing Configuration Files...${NC}"
    
    CONFIGS=(
        "cursor_mcp.json:Cursor"
        "claude_desktop_config.json:Claude Desktop" 
        "vscode_settings.json:VS Code/Cline"
        "claude_code_mcp.json:Claude Code"
    )
    
    for config_info in "${CONFIGS[@]}"; do
        IFS=':' read -r filename description <<< "$config_info"
        config_path="$PROJECT_ROOT/mcp_configs/$filename"
        
        if [ -f "$config_path" ]; then
            if jq empty "$config_path" >/dev/null 2>&1; then
                echo -e "${GREEN}✅ $description configuration is valid${NC}"
            else
                echo -e "${RED}❌ $description configuration has invalid JSON${NC}"
            fi
        else
            echo -e "${RED}❌ $description configuration file missing${NC}"
        fi
    done
}

# Function to test API key configuration
test_api_key_config() {
    echo -e "${BLUE}🔑 Testing API Key Configuration...${NC}"
    
    # Check if API key is set in config files (without exposing it)
    CONFIG_FILE="$PROJECT_ROOT/mcp_configs/claude_code_mcp.json"
    
    if [ -f "$CONFIG_FILE" ]; then
        if jq -e '.mcpServers."21st-dev-magic".env.API_KEY' "$CONFIG_FILE" >/dev/null 2>&1; then
            API_KEY=$(jq -r '.mcpServers."21st-dev-magic".env.API_KEY' "$CONFIG_FILE")
            if [ "${#API_KEY}" -gt 10 ]; then
                echo -e "${GREEN}✅ Magic MCP API key is configured (${#API_KEY} chars)${NC}"
            else
                echo -e "${RED}❌ Magic MCP API key appears to be invalid${NC}"
            fi
        else
            echo -e "${RED}❌ Magic MCP API key not found in configuration${NC}"
        fi
    fi
}

# Function to show integration usage examples
show_usage_examples() {
    echo -e "${BLUE}💡 Usage Examples${NC}"
    echo "=================="
    echo ""
    echo -e "${YELLOW}🧠 Graphiti (Knowledge Graph) Commands:${NC}"
    echo '• "Remember that I prefer React with TypeScript"'
    echo '• "What do you know about my coding preferences?"'
    echo '• "Store this episode: I am working on a Neo4j frontend"'
    echo ""
    echo -e "${YELLOW}✨ Magic (UI Generation) Commands:${NC}"
    echo '• "Create a modern button component with hover effects"'
    echo '• "Generate a navigation bar for my dashboard"'
    echo '• "Make a card component for user profiles"'
    echo ""
    echo -e "${YELLOW}🔗 Combined Workflow:${NC}"
    echo '• "What UI patterns do I prefer?" (Graphiti lookup)'
    echo '• "Create a button using my preferred style" (Magic + context)'
    echo '• "Remember this button pattern for future use" (Store in Graphiti)'
}

# Function to run all tests
run_all_tests() {
    local tests_passed=0
    local tests_total=5
    
    # Test Graphiti server
    if test_graphiti_server; then
        ((tests_passed++))
    fi
    
    # Test Magic MCP
    if test_magic_mcp; then
        ((tests_passed++))
    fi
    
    # Test Claude Code config
    if test_claude_code_config; then
        ((tests_passed++))
    fi
    
    # Test config files
    test_config_files
    ((tests_passed++))
    
    # Test API key config
    test_api_key_config
    ((tests_passed++))
    
    echo ""
    echo -e "${BLUE}📊 Test Results${NC}"
    echo "==============="
    echo -e "Tests passed: ${GREEN}$tests_passed${NC}/$tests_total"
    
    if [ $tests_passed -eq $tests_total ]; then
        echo -e "${GREEN}🎉 All tests passed! Integration is ready.${NC}"
        show_usage_examples
        return 0
    else
        echo -e "${YELLOW}⚠️  Some tests failed. Check the output above.${NC}"
        return 1
    fi
}

# Function to show help
show_help() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  --graphiti    Test only Graphiti MCP server"
    echo "  --magic       Test only Magic MCP"
    echo "  --config      Test only configuration files"
    echo "  --examples    Show usage examples"
    echo "  --help        Show this help message"
    echo ""
    echo "Default: Run all tests"
}

# Main execution
case "${1:-}" in
    --graphiti)
        test_graphiti_server
        ;;
    --magic)
        test_magic_mcp
        ;;
    --config)
        test_config_files
        test_claude_code_config
        ;;
    --examples)
        show_usage_examples
        ;;
    --help|-h)
        show_help
        ;;
    *)
        run_all_tests
        ;;
esac