# MCP Server Integration Guide

## Overview

The Neo4j Graphiti project includes a fully integrated Model Context Protocol (MCP) server that allows AI agents to interact with the knowledge graph through standardized tools.

## MCP Server Location

The MCP server is located in:
- **Primary**: `packages/mcp-server/mcp_server/graphiti_mcp_server.py`
- **Original**: `graphiti/mcp_server/graphiti_mcp_server.py`

## Configuration

### Claude Desktop Configuration

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "neo4j-graphiti": {
      "command": "uv",
      "args": [
        "run",
        "--directory",
        "/path/to/neo4j-graphiti/packages/mcp-server/mcp_server",
        "graphiti_mcp_server.py",
        "--transport",
        "stdio"
      ],
      "env": {
        "NEO4J_URI": "bolt://localhost:7687",
        "NEO4J_USER": "neo4j",
        "NEO4J_PASSWORD": "password",
        "OPENAI_API_KEY": "your-api-key"
      }
    }
  }
}
```

### VS Code / Cursor Configuration

For VS Code with Continue extension or Cursor IDE:

```json
{
  "mcpServers": {
    "neo4j-graphiti": {
      "command": "python",
      "args": [
        "/path/to/neo4j-graphiti/packages/mcp-server/mcp_server/graphiti_mcp_server.py",
        "--transport",
        "stdio"
      ],
      "env": {
        "NEO4J_URI": "bolt://localhost:7687",
        "NEO4J_USER": "neo4j",
        "NEO4J_PASSWORD": "password",
        "OPENAI_API_KEY": "your-api-key"
      }
    }
  }
}
```

## Available MCP Tools

### 1. add_memory
Add new episodes (memories) to the knowledge graph.

**Parameters:**
- `name` (str): Name of the episode
- `episode_body` (str): Content to persist (text, JSON, or message format)
- `group_id` (str, optional): Group identifier for organizing memories
- `source` (str, optional): Source type - "text", "json", or "message"
- `source_description` (str, optional): Description of the source

**Example:**
```python
add_memory(
    name="Meeting Notes",
    episode_body="Discussed Q1 goals with team. John will lead the frontend development.",
    source="text",
    group_id="project-alpha"
)
```

### 2. search_memory_nodes
Search for entities in the knowledge graph.

**Parameters:**
- `query` (str): Search query
- `group_ids` (list, optional): Filter by group IDs
- `max_nodes` (int, optional): Maximum results (default: 10)
- `entity` (str, optional): Filter by entity type ("Preference", "Procedure")

**Example:**
```python
search_memory_nodes(
    query="frontend development",
    entity="Person",
    max_nodes=5
)
```

### 3. search_memory_facts
Search for relationships between entities.

**Parameters:**
- `query` (str): Search query
- `group_ids` (list, optional): Filter by group IDs
- `max_facts` (int, optional): Maximum results (default: 10)

**Example:**
```python
search_memory_facts(
    query="leads development",
    max_facts=10
)
```

### 4. get_episodes
Retrieve recent memory episodes.

**Parameters:**
- `group_id` (str, optional): Group ID to filter
- `last_n` (int, optional): Number of episodes (default: 10)

**Example:**
```python
get_episodes(
    group_id="project-alpha",
    last_n=5
)
```

### 5. delete_episode
Remove an episode from the graph.

**Parameters:**
- `uuid` (str): UUID of the episode to delete

### 6. delete_entity_edge
Remove a relationship from the graph.

**Parameters:**
- `uuid` (str): UUID of the edge to delete

### 7. get_entity_edge
Retrieve a specific relationship by UUID.

**Parameters:**
- `uuid` (str): UUID of the edge

### 8. clear_graph
Reset the entire knowledge graph (use with caution).

**Parameters:** None

## Testing MCP Integration

### 1. Verify Server Startup

```bash
# Test the MCP server directly
cd packages/mcp-server/mcp_server
uv run graphiti_mcp_server.py --transport stdio

# You should see:
# MCP server running on stdio transport
```

### 2. Test with Claude Desktop

1. Update your Claude Desktop configuration
2. Restart Claude Desktop
3. In Claude, type: `/mcp` to see available servers
4. Test with: "Search my memory for recent projects"

### 3. Integration Test Script

Create `test_mcp.py`:

```python
import asyncio
from graphiti_mcp_server import add_memory, search_memory_nodes

async def test_mcp():
    # Add a memory
    result = await add_memory(
        name="Test Memory",
        episode_body="This is a test memory for MCP integration",
        source="text"
    )
    print(f"Added memory: {result}")
    
    # Search for it
    nodes = await search_memory_nodes(
        query="test memory",
        max_nodes=5
    )
    print(f"Found nodes: {nodes}")

asyncio.run(test_mcp())
```

## Environment Variables

Required environment variables for the MCP server:

```bash
# Neo4j Connection
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password

# OpenAI API (for entity extraction)
OPENAI_API_KEY=your-api-key

# Optional
SEMAPHORE_LIMIT=10
USE_PARALLEL_RUNTIME=false
```

## Docker Deployment

Run the MCP server with Docker:

```bash
cd packages/mcp-server/mcp_server
docker-compose -f docker-compose-local.yml up
```

Docker Compose configuration:

```yaml
services:
  mcp-server:
    build: .
    environment:
      - NEO4J_URI=bolt://neo4j:7687
      - NEO4J_USER=neo4j
      - NEO4J_PASSWORD=password
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    ports:
      - "8000:8000"
    depends_on:
      - neo4j
  
  neo4j:
    image: neo4j:5-enterprise
    environment:
      - NEO4J_AUTH=neo4j/password
    ports:
      - "7474:7474"
      - "7687:7687"
```

## Troubleshooting

### Server Won't Start

1. Check Python version (3.10+ required):
```bash
python --version
```

2. Verify dependencies:
```bash
cd packages/mcp-server/mcp_server
uv sync
```

3. Check Neo4j connection:
```bash
curl http://localhost:7474
```

### Connection Issues

1. Verify Neo4j is running:
```bash
docker ps | grep neo4j
```

2. Test database connection:
```python
from neo4j import GraphDatabase
driver = GraphDatabase.driver("bolt://localhost:7687", auth=("neo4j", "password"))
driver.verify_connectivity()
```

### Memory Not Persisting

1. Check OpenAI API key is valid
2. Verify entity extraction is working
3. Check Neo4j logs for errors

## Best Practices

1. **Search Before Adding**: Always search for existing information before adding new memories
2. **Use Entity Types**: Filter searches by entity type for better results
3. **Group Memories**: Use group_id to organize related memories
4. **Structured Data**: Use JSON format for complex structured information
5. **Temporal Awareness**: The system tracks when facts were created and their validity

## Integration with Frontend

The frontend application at `apps/frontend` can visualize the graph data managed by the MCP server:

1. Start the backend API:
```bash
cd apps/server
uvicorn graph_service.main:app --reload
```

2. Start the frontend:
```bash
cd apps/frontend
npm run dev
```

3. Access the 3D graph visualization at http://localhost:5173

## Advanced Usage

### Custom Entity Types

Define custom entity types in your memories:

```python
add_memory(
    name="Custom Entity",
    episode_body='{"type": "CustomType", "properties": {...}}',
    source="json"
)
```

### Temporal Queries

The system maintains temporal information:
- `created_at`: When the fact was created
- `valid_from`: When the fact became true
- `valid_until`: When the fact stopped being true

### Batch Operations

For bulk imports, use the server API directly:

```python
import requests

requests.post(
    "http://localhost:8000/bulk/add-episodes",
    json={
        "episodes": [
            {"name": "Episode 1", "content": "..."},
            {"name": "Episode 2", "content": "..."}
        ]
    }
)
```

## References

- [MCP Specification](https://modelcontextprotocol.io/)
- [Graphiti Documentation](https://github.com/getzep/graphiti)
- [Neo4j Documentation](https://neo4j.com/docs/)

---

*Last Updated: January 2025*