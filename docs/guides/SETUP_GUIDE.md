# Complete Setup Guide - Neo4j Graphiti Integration

This guide provides step-by-step instructions for setting up the complete Neo4j Graphiti temporal knowledge graph system with Claude Code integration.

## 📋 Prerequisites

### Required Software
- **Docker Desktop** (latest version)
- **Python 3.10+** with pip
- **uv package manager**: `curl -LsSf https://astral.sh/uv/install.sh | sh`
- **Claude Code CLI**: Install from [claude.ai/code](https://claude.ai/code)
- **OpenAI API Key**: Get from [platform.openai.com](https://platform.openai.com/api-keys)

### System Requirements
- **RAM**: Minimum 8GB (16GB recommended)
- **Storage**: At least 5GB free space
- **OS**: macOS, Linux, or Windows with WSL2

## 🗄️ Database Setup

### 1. Start Neo4j Container

```bash
# Start Neo4j with proper configuration
docker run -d \
  --name neo4j-graphiti \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/password \
  -e NEO4J_PLUGINS='["apoc"]' \
  -v neo4j_data:/data \
  -v neo4j_logs:/logs \
  --restart unless-stopped \
  neo4j:5.26.2
```

### 2. Verify Neo4j Connection

```bash
# Check container status
docker ps | grep neo4j

# Test database connection
docker exec neo4j-graphiti cypher-shell -u neo4j -p password "RETURN 'Connected' as status"
```

### 3. Access Neo4j Browser (Optional)
- Open http://localhost:7474 in your browser
- Login with username: `neo4j`, password: `password`

## 🐍 Python Environment Setup

### 1. Navigate to Project
```bash
cd /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti
```

### 2. Install Graphiti Dependencies
```bash
cd graphiti/mcp_server
uv sync
```

### 3. Verify Installation
```bash
# Check if all packages are installed
uv pip list | grep graphiti
```

## ⚙️ Environment Configuration

### 1. Configure Environment Variables
The `.env` file should contain:

```env
# Neo4j Database Configuration
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password

# OpenAI API Configuration  
OPENAI_API_KEY=your_openai_api_key_here
MODEL_NAME=gpt-4o-mini

# Graphiti Configuration
SEMAPHORE_LIMIT=10
GROUP_ID=default

# Docker Configuration
COMPOSE_PROJECT_NAME=neo4j-graphiti
```

### 2. Update OpenAI API Key
Replace `your_openai_api_key_here` with your actual OpenAI API key:

```bash
# Edit the .env file
nano .env
```

## 🔧 Claude Code Integration

### 1. Add MCP Server

```bash
claude mcp add "neo4j-graphiti" \
  --env "NEO4J_URI=bolt://localhost:7687" \
  --env "NEO4J_USER=neo4j" \
  --env "NEO4J_PASSWORD=password" \
  --env "OPENAI_API_KEY=your_actual_api_key_here" \
  -s local \
  -- /Users/rdmtv/.local/bin/uv run \
     --directory /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti/graphiti/mcp_server \
     graphiti_mcp_server.py --transport stdio --model gpt-4o-mini
```

### 2. Verify Connection

```bash
# Check if server is connected
claude mcp list | grep neo4j-graphiti
# Should show: ✓ Connected

# Get detailed information
claude mcp get neo4j-graphiti
```

### 3. Test Functionality

Open Claude Code and try:
```
Add this information to the knowledge graph: "Claude is an AI assistant created by Anthropic"
```

## 🧪 Testing and Verification

### 1. Database Health Check
```bash
# Verify Neo4j is running
docker exec neo4j-graphiti cypher-shell -u neo4j -p password \
  "MATCH (n) RETURN count(n) as node_count"
```

### 2. MCP Server Health
```bash
# Test MCP server directly
cd graphiti/mcp_server
NEO4J_URI=bolt://localhost:7687 \
NEO4J_USER=neo4j \
NEO4J_PASSWORD=password \
OPENAI_API_KEY=your_key_here \
uv run graphiti_mcp_server.py --transport stdio --model gpt-4o-mini
```

### 3. Integration Test
```bash
# Run integration tests (if available)
cd graphiti
python -m pytest tests/ -k "integration"
```

## 🚀 Optional Components

### 1. FastAPI Server (for REST API)
```bash
cd graphiti/server
uv sync --extra dev
uvicorn graph_service.main:app --reload --port 8080
```

### 2. React Frontend (for visualization)
```bash
cd graphiti/frontend  
npm install
npm run dev
```

### 3. Docker Compose (alternative setup)
```bash
# Use Docker Compose for full stack
docker-compose up -d
```

## 📊 Usage Examples

### Basic Memory Operations
```python
# In Claude Code, you can now:
# 1. Add episodes to memory
# 2. Search for entities and relationships
# 3. Query temporal information
# 4. Build knowledge graphs over time
```

### Advanced Queries
```cypher
// Direct Neo4j queries (via Neo4j browser)
MATCH (n:Entity)-[r:RELATES_TO]->(m:Entity) 
RETURN n.name, r.fact, m.name 
ORDER BY r.created_at DESC 
LIMIT 10
```

## 🔄 Maintenance

### Regular Tasks
```bash
# Update dependencies
cd graphiti/mcp_server && uv sync --upgrade

# Clean up Docker resources
docker system prune -f

# Check Neo4j logs
docker logs neo4j-graphiti
```

### Backup and Restore
```bash
# Backup Neo4j data
docker exec neo4j-graphiti neo4j-admin database backup neo4j --to-path=/backups

# Export to file
docker cp neo4j-graphiti:/backups ./neo4j-backup
```

## 🏁 Next Steps

1. **Explore Examples**: Check `graphiti/examples/` for usage patterns
2. **Read Documentation**: Review `graphiti/README.md` for advanced features  
3. **Join Community**: Follow the [Graphiti GitHub](https://github.com/getzep/graphiti) for updates
4. **Customize**: Modify configurations in `config/` directory for your needs

## 📞 Support

- **Issues**: Check [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)
- **Claude Code**: Visit [docs.anthropic.com/claude-code](https://docs.anthropic.com/en/docs/claude-code)
- **Graphiti**: See [GitHub Issues](https://github.com/getzep/graphiti/issues)

---

🎉 **Congratulations!** Your Neo4j Graphiti temporal knowledge graph system is now ready for use with Claude Code.