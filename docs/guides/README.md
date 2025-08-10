# Neo4j Graphiti Integration

A comprehensive setup for using [Graphiti](https://github.com/getzep/graphiti) temporal knowledge graphs with Neo4j database and Claude Code MCP integration.

## 📁 Project Structure

```
neo4j-graphiti/
├── README.md                           # This file
├── SETUP_GUIDE.md                     # Detailed setup instructions  
├── .env                               # Environment configuration
├── docker-compose.yml                 # Neo4j container setup
├── graphiti/                          # Main Graphiti installation
│   ├── graphiti_core/                # Core Python library
│   ├── mcp_server/                   # MCP server for Claude Code
│   ├── server/                       # FastAPI REST server
│   ├── frontend/                     # React visualization frontend
│   ├── examples/                     # Usage examples
│   └── tests/                        # Test suite
├── config/                           # Configuration files
│   ├── mcp/                          # MCP configurations
│   │   ├── claude_code.json         # Claude Code config
│   │   ├── claude_desktop.json      # Claude Desktop config
│   │   └── cursor.json              # Cursor IDE config
│   └── neo4j/                        # Neo4j configurations
├── scripts/                          # Utility scripts
│   ├── start-services.sh             # Start all services
│   └── test-integration.sh           # Integration tests
└── docs/                            # Documentation
    ├── TROUBLESHOOTING.md
    └── API_REFERENCE.md
```

## 🚀 Quick Start

### Prerequisites
- Docker Desktop (for Neo4j)
- Python 3.10+ with uv package manager
- Claude Code CLI
- OpenAI API key

### 1. Start Neo4j Database
```bash
docker run -d \
  --name neo4j-graphiti \
  -p 7474:7474 -p 7687:7687 \
  -e NEO4J_AUTH=neo4j/password \
  neo4j:5.26.2
```

### 2. Install Dependencies
```bash
cd graphiti/mcp_server
uv sync
```

### 3. Configure Environment
Copy and customize the `.env` file with your OpenAI API key:
```bash
cp .env.example .env
# Edit .env with your OPENAI_API_KEY
```

### 4. Add to Claude Code
```bash
claude mcp add "neo4j-graphiti" \
  --env "NEO4J_URI=bolt://localhost:7687" \
  --env "NEO4J_USER=neo4j" \
  --env "NEO4J_PASSWORD=password" \
  --env "OPENAI_API_KEY=your_key_here" \
  -s local \
  -- /Users/rdmtv/.local/bin/uv run \
     --directory /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti/graphiti/mcp_server \
     graphiti_mcp_server.py --transport stdio --model gpt-4o-mini
```

### 5. Verify Connection
```bash
claude mcp list | grep neo4j-graphiti
# Should show: ✓ Connected
```

## 🔧 Available Tools

When connected to Claude Code, Graphiti provides these MCP tools:

- **add_episode**: Add episodes to knowledge graph
- **search_nodes**: Search for relevant entities
- **search_facts**: Search for relationships/edges
- **delete_entity_edge**: Remove specific relationships
- **delete_episode**: Remove episodes
- **get_entity_edge**: Get relationship details
- **get_episodes**: Get recent episodes
- **clear_graph**: Clear all data and rebuild
- **get_status**: Check server status

## 🎯 Use Cases

- **AI Agent Memory**: Persistent memory across conversations
- **Knowledge Management**: Build and query complex knowledge graphs
- **Temporal Analysis**: Track how information changes over time
- **Relationship Discovery**: Find connections between entities
- **Context Awareness**: Maintain rich contextual understanding

## 🔗 Related Links

- [Graphiti GitHub Repository](https://github.com/getzep/graphiti)
- [Neo4j Documentation](https://neo4j.com/docs/)
- [Claude Code MCP Guide](https://docs.anthropic.com/en/docs/claude-code/mcp)

## 📄 License

This project follows the same license as the original Graphiti project.

---

For detailed setup instructions, see [SETUP_GUIDE.md](./SETUP_GUIDE.md)
For troubleshooting, see [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)