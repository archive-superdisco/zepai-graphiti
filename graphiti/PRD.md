# Graphiti Installation and Setup PRD
## Product Requirements Document

### Executive Summary
Graphiti is a temporal knowledge graph framework designed for AI agents, enabling real-time incremental updates and sophisticated graph-based retrieval. This document outlines the requirements for installing, configuring, and testing a fully functional Graphiti instance.

### Project Overview
- **Product**: Graphiti - A temporal knowledge graph framework
- **Purpose**: Build and query knowledge graphs with temporal awareness for AI applications
- **Key Technologies**: Python 3.10+, Neo4j/FalkorDB, OpenAI API, LangChain/LangGraph

### Core Requirements

#### 1. System Requirements
- **Python**: 3.10 or higher
- **Database**: Neo4j 5.26+ or FalkorDB 1.1.2+
- **API Keys**: OpenAI API key (required), optional: Anthropic, Google Gemini, Groq
- **OS**: Cross-platform (macOS, Linux, Windows)

#### 2. Installation Objectives
- Install Graphiti core library with all necessary dependencies
- Configure database connections (Neo4j or FalkorDB)
- Set up API credentials for LLM providers
- Validate installation with quickstart examples
- Enable development environment for future modifications

#### 3. Key Features to Enable
- **Real-time Updates**: Incremental graph updates without batch recomputation
- **Bi-temporal Model**: Track event occurrence and ingestion times
- **Hybrid Search**: Semantic embeddings + keyword (BM25) + graph traversal
- **Custom Entities**: Support for developer-defined entities via Pydantic
- **Multiple LLM Support**: OpenAI (default), Anthropic, Gemini, Groq, Ollama

### Technical Architecture

#### Core Components
1. **graphiti_core/**: Main library
   - `graphiti.py`: Main orchestrator class
   - `driver/`: Database drivers (Neo4j, FalkorDB)
   - `llm_client/`: LLM provider clients
   - `embedder/`: Embedding providers
   - `search/`: Hybrid search implementation

2. **server/**: FastAPI REST service
   - API endpoints for ingestion and retrieval
   - Docker-ready deployment

3. **mcp_server/**: Model Context Protocol server
   - Integration with AI assistants (Claude, Cursor)
   - Docker compose setup with Neo4j

### Installation Steps

#### Phase 1: Environment Setup
1. Create and activate Python virtual environment
2. Install uv package manager (recommended) or use pip
3. Clone repository or install via package manager

#### Phase 2: Dependencies
1. Core installation: `pip install graphiti-core` or `uv add graphiti-core`
2. Optional providers:
   - FalkorDB: `pip install graphiti-core[falkordb]`
   - Anthropic: `pip install graphiti-core[anthropic]`
   - Google Gemini: `pip install graphiti-core[google-genai]`
   - Groq: `pip install graphiti-core[groq]`

#### Phase 3: Configuration
1. Environment variables:
   ```bash
   OPENAI_API_KEY=your-openai-api-key-here
   NEO4J_URI=bolt://localhost:7687
   NEO4J_USER=neo4j
   NEO4J_PASSWORD=password
   SEMAPHORE_LIMIT=10  # Concurrency control
   USE_PARALLEL_RUNTIME=false  # Neo4j enterprise feature
   ```

2. Database setup:
   - Neo4j: Install via Neo4j Desktop or Docker
   - FalkorDB: `docker run -p 6379:6379 -p 3000:3000 -it --rm falkordb/falkordb:latest`

#### Phase 4: Validation
1. Run quickstart examples
2. Test basic operations:
   - Add episodes (text, JSON, messages)
   - Search nodes and edges
   - Hybrid search with reranking

### Development Setup

#### Tools and Commands
- **Format**: `make format` (ruff import sorting + formatting)
- **Lint**: `make lint` (ruff + pyright type checking)
- **Test**: `make test` (pytest with async support)
- **All checks**: `make check`

#### Testing Strategy
- Unit tests: Basic functionality
- Integration tests: Database connections (marked with `_int`)
- End-to-end: Complete workflows

### Deployment Options

#### 1. Standalone Python
- Direct usage via Python scripts
- Jupyter notebooks for experimentation

#### 2. REST API Server
- FastAPI service at port 8000
- Docker deployment with Neo4j

#### 3. MCP Server
- Integration with AI assistants
- SSE or stdio transport options

### Success Criteria
1. ✅ Graphiti core installed and importable
2. ✅ Database connection established
3. ✅ API keys configured and validated
4. ✅ Quickstart example runs successfully
5. ✅ Can add episodes and search graph
6. ✅ Development environment ready for modifications

### Risk Mitigation
- **API Rate Limits**: Control via SEMAPHORE_LIMIT
- **Database Compatibility**: Support both Neo4j and FalkorDB
- **LLM Provider Issues**: Multiple provider support
- **Version Conflicts**: Use virtual environment

### Future Enhancements
- Custom graph schemas
- Enhanced retrieval capabilities
- Expanded test coverage
- Performance optimizations

### Documentation Resources
- Official docs: https://help.getzep.com/graphiti
- GitHub: https://github.com/getzep/graphiti
- Discord: Zep server #Graphiti channel
- Paper: https://arxiv.org/abs/2501.13956