# MCP Server Context & Handoff Documentation

## 🎯 Project Overview

This is **ZepAI-Graphiti**, an independent knowledge graph solution built on top of Graphiti, featuring:
- Modern React frontend with 21st.dev-inspired UI design
- FastAPI backend with GraphQL support
- Neo4j graph database for knowledge storage
- MCP (Model Context Protocol) server for AI agent integration

**Important**: This is now an **independent repository**, not a fork. We can track Graphiti updates via the upstream remote.

## 📁 Project Structure & Paths

### Local Development
- **Root Path**: `/Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti`
- **GitHub**: `https://github.com/superdisco-main/zepai-graphiti`

### Key Directories
```
neo4j-graphiti/
├── apps/
│   ├── frontend/           # React + TypeScript (Port 5175)
│   │   ├── src/components/layout/ModernAppLayout.tsx
│   │   └── src/styles/globals.css (Tailwind v4 compatible)
│   └── server/            # FastAPI backend (Port 8000)
├── graphiti/              # Core Graphiti framework
│   ├── graphiti_core/    # Core library
│   └── mcp_server/       # 🎯 MCP SERVER LOCATION
│       ├── graphiti_mcp_server.py
│       ├── mcp_config_stdio_example.json
│       └── README.md
├── scripts/
│   └── manage-neo4j.sh   # Docker container management
├── NEO4J_RULES.md        # Container management rules
└── UPGRADE_SUMMARY.md    # Recent improvements log
```

## 🐳 Docker & Infrastructure

### Neo4j Container (CRITICAL - Single Container Policy)
- **Container Name**: `neo4j-graphiti`
- **Image**: `neo4j:5.26.2` (ONLY version allowed)
- **Ports**: 
  - HTTP: `7474` (Web interface: http://localhost:7474)
  - Bolt: `7687` (Database connection)
- **Credentials**: `neo4j` / `password`
- **Management**: Use `./scripts/manage-neo4j.sh` for all operations

### Management Commands
```bash
# Start Neo4j
./scripts/manage-neo4j.sh start

# Check status
./scripts/manage-neo4j.sh status

# Stop Neo4j
./scripts/manage-neo4j.sh stop

# Clean old images
./scripts/manage-neo4j.sh cleanup
```

### Current Running Services
```bash
# Frontend (React + Vite)
http://localhost:5175

# Backend (FastAPI)
http://localhost:8000

# Neo4j Browser
http://localhost:7474

# Docker containers
neo4j-graphiti (neo4j:5.26.2) - Up 19+ hours
mcp-browser-tools (browser tools) - Up ~1 hour
```

## 🔧 Technical Stack

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 7.1.1
- **Styling**: Tailwind CSS v4 (compatibility fixed)
- **UI Components**: 21st.dev-inspired modern design
- **Key Features**: 
  - Responsive sidebar with gradient styling
  - Dashboard with mock analytics
  - Graph visualization (3D + Cosmograph)
  - Real-time WebSocket connections

### Backend
- **Framework**: FastAPI
- **Database**: Neo4j via Bolt protocol
- **Authentication**: Basic (configurable)
- **API Features**: RESTful + GraphQL endpoints

### MCP Server (TARGET FOR WORK)
- **Location**: `/graphiti/mcp_server/`
- **Main File**: `graphiti_mcp_server.py`
- **Python Environment**: UV package manager
- **Configuration**: Both stdio and SSE examples available

## 🔗 Git Configuration

### Remotes
```bash
origin    https://github.com/superdisco-main/zepai-graphiti.git (our repo)
upstream  https://github.com/getzep/graphiti.git (original Graphiti)
```

### Branches
- **main**: Our custom solution (latest improvements)
- **old-main-backup**: Original GitHub state preserved

### Recent Commits
```
3f7e898 Fix Tailwind CSS v4 compatibility and finalize UI improvements
11b9f5e Update README with recent improvements and Neo4j management details
59f98e6 Add Neo4j management script and documentation
```

## 🎨 UI/UX Current State

### Modern Design Features
- ✅ 21st.dev-inspired sidebar with tooltips
- ✅ Gradient styling and visual hierarchy
- ✅ Responsive design (mobile-friendly)
- ✅ Real-time connection status indicators
- ✅ Dashboard with analytics cards and charts
- ✅ Dark/light mode variables ready

### Fixed Issues
- ✅ Tailwind CSS v4 compatibility (removed @apply directives)
- ✅ Layout overlap issues resolved
- ✅ WebSocket connection handling
- ✅ Build errors resolved

## 📡 MCP Server Integration Points

### Current MCP Setup
- **MCP Server Path**: `/graphiti/mcp_server/`
- **Configuration Files**:
  - `mcp_config_stdio_example.json` - Standard I/O transport
  - `mcp_config_sse_example.json` - Server-Sent Events transport
- **Dependencies**: Managed via UV (uv.lock file)

### Environment Variables Needed
```bash
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password
OPENAI_API_KEY=your-openai-api-key
SEMAPHORE_LIMIT=10
USE_PARALLEL_RUNTIME=false
```

### MCP Tools Available
- `add_memory` - Add episodes to knowledge graph
- `search_memory_nodes` - Search for entities
- `search_memory_facts` - Find relationships
- `get_episodes` - Retrieve recent memories
- `delete_episode` - Remove memories
- `clear_graph` - Reset knowledge graph

## 🔄 Checking for Graphiti Updates

### How to Check for Updates
```bash
# Fetch latest from upstream
git fetch upstream

# Compare our main with upstream main
git log --oneline main..upstream/main

# Show specific differences
git diff main upstream/main -- graphiti/

# Check for new MCP server features
git diff main upstream/main -- graphiti/mcp_server/
```

### Integration Strategy
1. **Monitor upstream/main** for Graphiti core updates
2. **Preserve our customizations** in apps/ directory
3. **Selectively merge** relevant updates from graphiti/ directory
4. **Test thoroughly** after any upstream integration

## 🚨 Critical Rules & Policies

### Neo4j Container Rules
- ❌ **NEVER** create additional Neo4j containers
- ✅ **ALWAYS** use `neo4j-graphiti` container name
- ✅ **ONLY** use Neo4j version 5.26.2
- ✅ **USE** management script for all operations

### Development Workflow
1. **Check services**: Ensure Neo4j, frontend, backend are running
2. **Use management script**: For any Docker operations
3. **Test changes**: In isolated environment first
4. **Document updates**: In appropriate .md files
5. **Commit properly**: With descriptive messages

## 📝 Development Commands

### Quick Start (if services are down)
```bash
# Start Neo4j
./scripts/manage-neo4j.sh start

# Start Backend (in apps/server/)
source venv/bin/activate
uvicorn apps.server.main:app --reload --port 8000

# Start Frontend (in apps/frontend/)
npm run dev  # Will auto-select available port (5173, 5174, 5175...)

# Check MCP Server (in graphiti/mcp_server/)
uv run graphiti_mcp_server.py --transport stdio --help
```

### Health Checks
```bash
# Neo4j
curl http://localhost:7474

# Backend API
curl http://localhost:8000/health

# Frontend
curl http://localhost:5175
```

## 🎯 Current Working State

✅ **Frontend**: Modern UI, fully responsive, running on port 5175
✅ **Backend**: FastAPI server, Neo4j connected, port 8000
✅ **Database**: Neo4j 5.26.2, single container, properly managed
✅ **Repository**: Independent, upstream tracking configured
✅ **Documentation**: Comprehensive, up-to-date
✅ **Build**: All compatibility issues resolved

## 🚀 Next Steps for MCP Server Development

1. **Verify MCP server functionality** with current setup
2. **Test integration** with Claude Code/Desktop
3. **Enhance MCP capabilities** based on our custom UI features
4. **Monitor upstream updates** for new Graphiti features
5. **Maintain compatibility** with our custom architecture

## 📞 Handoff Notes

This context provides everything needed to:
- Understand our custom solution architecture
- Work with the MCP server component
- Check for and integrate Graphiti updates
- Maintain the Neo4j single-container policy
- Continue development without breaking existing functionality

The application is currently in a **stable, working state** with modern UI and proper infrastructure management.