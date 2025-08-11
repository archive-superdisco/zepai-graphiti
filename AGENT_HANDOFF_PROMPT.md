# 🤖 Agent Handoff Prompt for MCP Server Development

## Context for New Agent Session

You are being handed off a **ZepAI-Graphiti** project to work specifically on the **MCP (Model Context Protocol) server** component. This is an independent knowledge graph solution built on top of Graphiti with a modern React frontend and FastAPI backend.

## 🎯 Your Mission

Work on the **Graphiti MCP server** located at `/graphiti/mcp_server/` to enhance AI agent integration capabilities while maintaining compatibility with our custom solution architecture.

## 📍 Project Location & Access

### Local Paths
```bash
# Project root
cd /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti

# MCP Server (YOUR FOCUS AREA)
cd /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti/graphiti/mcp_server/

# Key files you'll work with:
# - graphiti_mcp_server.py (main MCP server)
# - mcp_config_stdio_example.json (configuration)
# - README.md (MCP documentation)
```

### GitHub Repository
- **URL**: https://github.com/superdisco-main/zepai-graphiti
- **Branch**: `main` (our independent solution)
- **Upstream**: `upstream` remote tracks original Graphiti at https://github.com/getzep/graphiti.git

## 🐳 Infrastructure Status (CRITICAL - READ CAREFULLY)

### Neo4j Database (MUST FOLLOW RULES)
- **Container Name**: `neo4j-graphiti` (ONLY this name allowed)
- **Version**: `neo4j:5.26.2` (ONLY this version)
- **Status**: Currently running (19+ hours uptime)
- **Ports**: 7474 (HTTP), 7687 (Bolt)
- **Credentials**: neo4j / password

### Management Commands (USE THESE ONLY)
```bash
# Check Neo4j status
./scripts/manage-neo4j.sh status

# If you need to restart Neo4j
./scripts/manage-neo4j.sh restart

# NEVER create new containers - use the script!
```

### Current Running Services
```bash
# Verify these are running:
- http://localhost:5175 (Frontend - React app)
- http://localhost:8000 (Backend - FastAPI) 
- http://localhost:7474 (Neo4j Browser)

# Check with:
curl -s http://localhost:7474 && echo "Neo4j OK"
curl -s http://localhost:8000/health && echo "Backend OK"  
curl -s http://localhost:5175 && echo "Frontend OK"
```

## 🔧 Technical Environment

### MCP Server Setup
```bash
# Navigate to MCP server directory
cd /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti/graphiti/mcp_server/

# Check current MCP server
uv run graphiti_mcp_server.py --transport stdio --help

# Environment variables needed:
export NEO4J_URI="bolt://localhost:7687"
export NEO4J_USER="neo4j" 
export NEO4J_PASSWORD="password"
export OPENAI_API_KEY="your-openai-api-key"
```

### Python Environment
- **Package Manager**: UV (not pip)
- **Lock File**: `uv.lock` (dependency management)
- **Config**: `pyproject.toml`

## 📊 Current Project State

### ✅ What's Working
- Modern React frontend with 21st.dev-inspired UI
- FastAPI backend with Neo4j integration
- Single Neo4j container (properly managed)
- Tailwind CSS v4 compatibility fixed
- Repository is independent (not a fork anymore)
- All build/runtime errors resolved

### 🎯 Your Focus Areas
1. **MCP Server Enhancement**: Improve AI agent integration
2. **Compatibility Check**: Ensure MCP works with our custom frontend
3. **Update Integration**: Check upstream Graphiti for MCP improvements
4. **Configuration**: Optimize MCP server settings

## 📋 Available MCP Tools (Current)
- `add_memory` - Add episodes to knowledge graph
- `search_memory_nodes` - Search for entities  
- `search_memory_facts` - Find relationships
- `get_episodes` - Retrieve recent memories
- `delete_episode` - Remove memories
- `clear_graph` - Reset knowledge graph

## 🔄 Checking for Graphiti Updates

```bash
# Fetch latest from original Graphiti
git fetch upstream

# Compare with upstream
git log --oneline main..upstream/main -- graphiti/mcp_server/

# Check for new MCP features
git diff main upstream/main -- graphiti/mcp_server/
```

## ⚠️ Critical Rules (MUST FOLLOW)

### Neo4j Container Policy
- ❌ NEVER create new Neo4j containers
- ❌ NEVER use different Neo4j versions  
- ✅ ALWAYS use `./scripts/manage-neo4j.sh` for Docker operations
- ✅ ONLY use container name `neo4j-graphiti`

### Development Guidelines
1. **Read context first**: Review `/MCP_SERVER_CONTEXT.md` for complete details
2. **Test carefully**: Any changes should not break existing functionality
3. **Use management scripts**: For all Docker operations
4. **Document changes**: Update relevant .md files
5. **Commit properly**: With descriptive commit messages

## 🚀 Quick Start Verification

```bash
# 1. Verify you're in the right place
pwd  # Should show: /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti

# 2. Check services status
./scripts/manage-neo4j.sh status
curl -s http://localhost:8000/health | jq .
curl -s http://localhost:5175 | head -10

# 3. Check MCP server
cd graphiti/mcp_server/
uv run graphiti_mcp_server.py --transport stdio --help

# 4. If everything looks good, you're ready to work on MCP enhancements!
```

## 📞 What to Expect

- **Project is stable**: All major issues resolved
- **Infrastructure running**: Neo4j, frontend, backend all operational  
- **Modern UI**: Completely redesigned with professional appearance
- **Clean codebase**: Organized structure, archived old files
- **Documentation**: Comprehensive guides available

## 🎯 Success Criteria

Your work is successful if:
1. **MCP server functionality** is enhanced or optimized
2. **Compatibility maintained** with our custom frontend/backend
3. **Documentation updated** to reflect any changes
4. **No breaking changes** to existing functionality
5. **Integration tested** with AI agents (Claude, etc.)

## 📁 Key Files to Review

```bash
# Essential context
/MCP_SERVER_CONTEXT.md           # Complete technical context
/NEO4J_RULES.md                  # Container management rules  
/UPGRADE_SUMMARY.md              # Recent improvements log
/README.md                       # Project overview

# MCP-specific
/graphiti/mcp_server/README.md           # MCP server documentation
/graphiti/mcp_server/graphiti_mcp_server.py  # Main server file
```

## 🚨 Emergency Contacts

If something breaks:
1. **Check service status**: Use health check commands above
2. **Restart Neo4j**: `./scripts/manage-neo4j.sh restart`
3. **Check logs**: Look at terminal outputs for errors
4. **Review documentation**: Context files have troubleshooting info

---

**You now have everything needed to work effectively on the MCP server component. The project is in a stable, working state - focus on enhancing MCP capabilities while maintaining compatibility with our custom solution!**