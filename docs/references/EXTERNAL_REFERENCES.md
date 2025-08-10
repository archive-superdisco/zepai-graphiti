# External References & Resources

This document lists all external repositories, libraries, and resources used in this project.

## Core Dependencies

### Graphiti - Original Library
- **Repository**: https://github.com/getzep/graphiti
- **Description**: Python library for building and querying knowledge graphs
- **Version**: Latest
- **Usage**: Core graph operations and memory management

### Neo4j
- **Website**: https://neo4j.com/
- **Repository**: https://github.com/neo4j/neo4j
- **Documentation**: https://neo4j.com/docs/
- **Version**: 5.x
- **Usage**: Graph database backend

## MCP (Model Context Protocol)

### MCP Specification
- **Website**: https://modelcontextprotocol.io/
- **Repository**: https://github.com/modelcontextprotocol/servers
- **Documentation**: https://modelcontextprotocol.io/docs
- **Usage**: Protocol for AI agent tool integration

### MCP Server Examples
- **Repository**: https://github.com/modelcontextprotocol/servers
- **Specific Servers Referenced**:
  - Filesystem MCP: File operations
  - Memory MCP: Memory management patterns
  - Time MCP: Temporal operations

## Frontend Libraries

### React Force Graph
- **Repository**: https://github.com/vasturiano/react-force-graph
- **NPM**: react-force-graph-3d
- **Documentation**: https://github.com/vasturiano/react-force-graph/tree/master/example
- **Usage**: 3D graph visualization

### Three.js
- **Repository**: https://github.com/mrdoob/three.js
- **Website**: https://threejs.org/
- **Usage**: 3D rendering engine for graph visualization

### Radix UI
- **Repository**: https://github.com/radix-ui/primitives
- **Website**: https://www.radix-ui.com/
- **Usage**: Accessible UI components

### Tailwind CSS
- **Repository**: https://github.com/tailwindlabs/tailwindcss
- **Website**: https://tailwindcss.com/
- **Usage**: Utility-first CSS framework

### Zustand
- **Repository**: https://github.com/pmndrs/zustand
- **Documentation**: https://docs.pmnd.rs/zustand
- **Usage**: State management

## Backend Libraries

### FastAPI
- **Repository**: https://github.com/tiangolo/fastapi
- **Website**: https://fastapi.tiangolo.com/
- **Usage**: Modern web API framework

### Neo4j Python Driver
- **Repository**: https://github.com/neo4j/neo4j-python-driver
- **Documentation**: https://neo4j.com/docs/python-manual/current/
- **Usage**: Database connectivity

### Pydantic
- **Repository**: https://github.com/pydantic/pydantic
- **Documentation**: https://docs.pydantic.dev/
- **Usage**: Data validation

## Development Tools

### UV (Python Package Manager)
- **Repository**: https://github.com/astral-sh/uv
- **Documentation**: https://github.com/astral-sh/uv#readme
- **Usage**: Fast Python package management

### Vite
- **Repository**: https://github.com/vitejs/vite
- **Website**: https://vitejs.dev/
- **Usage**: Frontend build tool

### TypeScript
- **Repository**: https://github.com/microsoft/TypeScript
- **Website**: https://www.typescriptlang.org/
- **Usage**: Type-safe JavaScript

## AI/ML Libraries

### OpenAI
- **Repository**: https://github.com/openai/openai-python
- **Documentation**: https://platform.openai.com/docs
- **Usage**: LLM integration for entity extraction

### LangChain (Reference)
- **Repository**: https://github.com/langchain-ai/langchain
- **Documentation**: https://python.langchain.com/
- **Usage**: Patterns for AI agent development

## Infrastructure

### Docker
- **Repository**: https://github.com/docker/docker-ce
- **Hub Images Used**:
  - neo4j:5-enterprise
  - python:3.10-slim
  - node:18-alpine

### Docker Compose
- **Repository**: https://github.com/docker/compose
- **Usage**: Multi-container orchestration

## Testing Frameworks

### Pytest
- **Repository**: https://github.com/pytest-dev/pytest
- **Documentation**: https://docs.pytest.org/
- **Usage**: Python testing

### Vitest
- **Repository**: https://github.com/vitest-dev/vitest
- **Documentation**: https://vitest.dev/
- **Usage**: TypeScript/JavaScript testing

## Code Examples & Tutorials Referenced

### Neo4j Graph Academy
- **Website**: https://graphacademy.neo4j.com/
- **Courses Referenced**:
  - Building Knowledge Graphs
  - Graph Data Modeling

### MCP Implementation Examples
- **Repository**: https://github.com/modelcontextprotocol/servers/tree/main/src
- **Specific Examples**:
  - Filesystem server implementation
  - Database server patterns
  - Tool definition patterns

## Community Resources

### Neo4j Community
- **Forum**: https://community.neo4j.com/
- **Discord**: https://discord.gg/neo4j

### MCP Discord
- **Server**: Model Context Protocol Community

## License References

All external libraries are used according to their respective licenses:
- MIT License: Most JavaScript/TypeScript libraries
- Apache 2.0: Neo4j, FastAPI
- Various open source licenses as specified in each repository

## Version Compatibility Notes

- Neo4j: 5.x required for vector search capabilities
- Python: 3.10+ for type hints and async features
- Node.js: 18+ for native fetch API
- React: 18+ for concurrent features

## Future References to Explore

- **GraphRAG**: https://github.com/microsoft/graphrag
- **LlamaIndex**: https://github.com/run-llama/llama_index
- **Neo4j Vector Search**: https://neo4j.com/docs/graph-data-science/current/

---

*Last Updated: January 2025*
*Maintained by: Neo4j Graphiti Team*