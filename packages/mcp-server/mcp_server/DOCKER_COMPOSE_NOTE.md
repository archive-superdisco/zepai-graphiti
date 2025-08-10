# Docker Compose Notice

The docker-compose.yml file in this directory has been renamed to `docker-compose.yml.UNUSED` to prevent creating duplicate Neo4j containers.

## Current Setup

We use a single Neo4j container named `neo4j-graphiti` that:
- Runs on ports 7474 (web) and 7687 (bolt)
- Is managed directly with Docker commands
- Is accessible at http://localhost:7474/browser/

## To Use Docker Compose (Not Recommended)

If you need to use Docker Compose for development, be aware that it will create a separate Neo4j instance which may conflict with the main one.

Use the existing container instead:
```bash
# Check if container is running
docker ps | grep neo4j-graphiti

# Start if stopped  
docker start neo4j-graphiti

# Connect MCP server to existing container
claude mcp add neo4j-graphiti [with appropriate configuration]
```

## Why Single Container?

- Avoids port conflicts
- Prevents data duplication
- Simplifies management
- Maintains consistency with Claude Code MCP server configuration