# Neo4j Graphiti - AI Memory System

> A sophisticated knowledge graph system powered by Neo4j, designed for AI agents to maintain persistent, queryable memory with temporal awareness and relationship tracking.

## 🚀 Features

- **Knowledge Graph Storage**: Store and retrieve complex relationships between entities
- **Temporal Awareness**: Track when facts were created and their validity over time
- **MCP Server Integration**: Seamless integration with Model Context Protocol
- **Advanced Visualization**: Multiple visualization options including:
  - 3D Force Graph with react-force-graph
  - Cosmograph high-performance visualization
  - Analytics dashboard with real-time metrics
  - Pattern detection and community analysis
- **Rich Frontend**: React-based UI with enhanced Neo4j interface
- **CLI Tool**: Command-line interface for managing the graph
- **API Server**: FastAPI backend for REST operations
- **Graph Analytics**: Built-in analytics including:
  - Centrality measures
  - Community detection
  - Path analysis
  - Temporal activity tracking

## 📁 Project Structure

```
neo4j-graphiti/
├── apps/                    # Application components
│   ├── frontend/           # React frontend with TypeScript
│   ├── server/            # FastAPI backend server
│   └── cli/              # Command-line interface
├── packages/              # Shared packages
│   ├── graphiti-core/    # Core Graphiti library
│   └── mcp-server/       # MCP server implementation
├── docs/                 # Documentation
├── infrastructure/       # Infrastructure configuration
└── tests/               # Test suites
```

## 🛠️ Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.10+
- Neo4j 5.x database
- Docker (optional)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/superdisco-main/zepai-graphiti.git
cd neo4j-graphiti
```

2. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Install dependencies**

Frontend:
```bash
cd apps/frontend
npm install
```

Backend:
```bash
cd apps/server
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

4. **Start Neo4j database**
```bash
docker-compose up -d neo4j
```

5. **Run the applications**

Backend:
```bash
cd apps/server
uvicorn app.main:app --reload --port 8000
```

Frontend:
```bash
cd apps/frontend
npm run dev
```

## 🔌 MCP Server Integration

The Graphiti MCP server allows AI agents to interact with the knowledge graph.

### Configuration

Add to your Claude Desktop or VS Code configuration:

```json
{
  "mcpServers": {
    "neo4j-graphiti": {
      "command": "uv",
      "args": ["run", "graphiti_mcp_server.py", "--transport", "stdio"],
      "env": {
        "NEO4J_URI": "bolt://localhost:7687",
        "NEO4J_USER": "neo4j",
        "NEO4J_PASSWORD": "your-password",
        "OPENAI_API_KEY": "your-api-key"
      }
    }
  }
}
```

### Available MCP Tools

- `add_memory` - Add episodes to the knowledge graph
- `search_memory_nodes` - Search for entities
- `search_memory_facts` - Find relationships
- `get_episodes` - Retrieve recent memories
- `delete_episode` - Remove memories
- `clear_graph` - Reset the knowledge graph

## 📊 Frontend Features

- **Entity Management**: Create, view, and manage entities
- **3D Graph Visualization**: Interactive 3D graph view
- **Search Interface**: Natural language search
- **Project Organization**: Group entities by projects
- **Quick Memory Addition**: Rapid memory creation with aliases
- **Timeline View**: Temporal visualization of facts

## 🔧 Development

### Running Tests
```bash
# Backend tests
cd apps/server
pytest

# Frontend tests
cd apps/frontend
npm test
```

### Building for Production

Frontend:
```bash
cd apps/frontend
npm run build
```

Backend:
```bash
cd apps/server
python -m build
```

## 📚 Documentation

- [Setup Guide](docs/guides/SETUP_GUIDE.md)
- [API Documentation](docs/api/README.md)
- [Architecture Overview](docs/architecture/README.md)
- [Troubleshooting](docs/guides/TROUBLESHOOTING.md)

## 🔗 References & Credits

This project builds upon and integrates with:

- [Graphiti](https://github.com/getzep/graphiti) - Original Graphiti library by Zep
- [Neo4j](https://neo4j.com/) - Graph database platform
- [Model Context Protocol](https://modelcontextprotocol.io/) - MCP specification
- [Force Graph 3D](https://github.com/vasturiano/react-force-graph) - 3D graph visualization

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🏷️ Version

Current Version: 1.0.0

## 📮 Support

For issues and questions:
- GitHub Issues: [Create an issue](https://github.com/superdisco-main/zepai-graphiti/issues)
- Documentation: [Read the docs](docs/README.md)