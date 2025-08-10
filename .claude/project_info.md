# Graphiti Project Information

## Overview
Graphiti is a temporal knowledge graph framework designed for AI agents, enabling real-time incremental updates and sophisticated retrieval without batch recomputation.

## Current Status
- ✅ Repository cloned and analyzed
- ✅ Dependencies installed (Python 3.10.18, all packages)
- ✅ Environment configured (.env with OpenAI API key)
- ✅ Neo4j database running in Docker (port 7687)
- ✅ Installation tested and verified working

## Key Components

### 1. Core Library (`graphiti_core/`)
- Main orchestrator: `graphiti.py`
- Database drivers: Neo4j and FalkorDB support
- LLM clients: OpenAI, Anthropic, Gemini, Groq
- Hybrid search: Semantic + keyword (BM25) + graph traversal

### 2. Server (`server/`)
- FastAPI REST API service
- Docker-ready deployment
- Endpoints for ingestion and retrieval

### 3. MCP Server (`mcp_server/`)
- Model Context Protocol for AI assistants
- Works with Claude, Cursor, etc.
- SSE and stdio transport options

## Configuration

### Environment Variables
```bash
OPENAI_API_KEY=your-openai-api-key-here
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password
SEMAPHORE_LIMIT=10
USE_PARALLEL_RUNTIME=false
```

### Neo4j Database
- Running in Docker container: `graphiti-neo4j`
- HTTP interface: http://localhost:7474
- Bolt interface: bolt://localhost:7687
- Credentials: neo4j/password

## Development Commands

### From project root:
```bash
# Install/update dependencies
uv sync --extra dev

# Format code
make format

# Lint code
make lint

# Run tests
make test

# Run all checks
make check
```

### Run quickstart examples:
```bash
cd examples/quickstart
uv run python quickstart_neo4j.py
```

### Start/stop Neo4j:
```bash
# Start
docker compose -f docker-compose.neo4j.yml up -d

# Stop
docker compose -f docker-compose.neo4j.yml down

# View logs
docker logs graphiti-neo4j
```

## Testing
- Unit tests: `pytest tests/ -k "not _int"`
- Integration tests: `pytest tests/ -k "_int"`
- Test installation: `uv run python test_installation.py`

## Key Features
1. **Bi-temporal data model**: Track event occurrence and ingestion times
2. **Real-time updates**: No batch recomputation needed
3. **Hybrid retrieval**: Multiple search strategies
4. **Custom entities**: Pydantic model support
5. **Multi-LLM support**: OpenAI, Anthropic, Gemini, Groq, Ollama

## Next Steps
1. Explore quickstart examples in `examples/quickstart/`
2. Try the LangGraph agent in `examples/langgraph-agent/`
3. Set up MCP server for AI assistant integration
4. Read full documentation at https://help.getzep.com/graphiti

## Important Notes
- Warnings about parallel runtime are normal for Neo4j Community Edition
- Keep SEMAPHORE_LIMIT low (10) to avoid LLM rate limits
- The project uses `uv` for package management (faster than pip)
- All commands should be run from the project root unless specified

## Resources
- GitHub: https://github.com/getzep/graphiti
- Paper: https://arxiv.org/abs/2501.13956
- Discord: Zep server #Graphiti channel
- Context7 library ID: /getzep/graphiti