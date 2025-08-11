# Neo4j Container Management Rules

## 🎯 Single Container Policy

**IMPORTANT**: This project uses **ONLY ONE** Neo4j container to avoid confusion and resource waste.

### Container Details
- **Container Name**: `neo4j-graphiti`
- **Neo4j Version**: `5.26.2`
- **Ports**: 
  - HTTP: `7474`
  - Bolt: `7687`
- **Credentials**:
  - Username: `neo4j`
  - Password: `password`

## 🛠️ Management Script

Use the provided management script for all Neo4j operations:

```bash
# Start Neo4j (creates container if needed)
./scripts/manage-neo4j.sh start

# Stop Neo4j
./scripts/manage-neo4j.sh stop

# Check status
./scripts/manage-neo4j.sh status

# Clean up old images
./scripts/manage-neo4j.sh cleanup

# Restart
./scripts/manage-neo4j.sh restart
```

## ⚠️ Important Rules

1. **NEVER** create new Neo4j containers manually
2. **ALWAYS** use the container name `neo4j-graphiti`
3. **DO NOT** use different Neo4j versions
4. **ALWAYS** check for existing containers before creating new ones
5. **USE** the management script for all operations

## 🔗 Connection Settings

### Python/Backend
```python
NEO4J_URI = "bolt://localhost:7687"
NEO4J_USER = "neo4j"
NEO4J_PASSWORD = "password"
```

### Docker Compose
```yaml
services:
  neo4j:
    container_name: neo4j-graphiti
    image: neo4j:5.26.2
    ports:
      - "7474:7474"
      - "7687:7687"
```

## 🐳 Docker Commands Reference

### Check existing containers
```bash
docker ps -a | grep neo4j
```

### Remove old images
```bash
docker images | grep neo4j
docker rmi neo4j:5.26.0 neo4j:5.26  # Remove old versions
```

### Access Neo4j Browser
- URL: http://localhost:7474
- Login with: neo4j / password

## 📦 Data Persistence

Data is persisted using Docker volumes:
- `graphiti-neo4j-data` - Database files
- `graphiti-neo4j-logs` - Log files

These volumes ensure data persists across container restarts.

## 🚨 Troubleshooting

If you see multiple Neo4j containers:
1. Stop all containers: `docker stop $(docker ps -q | grep neo4j)`
2. Remove all containers: `docker rm $(docker ps -aq | grep neo4j)`
3. Use the management script: `./scripts/manage-neo4j.sh start`

## 🔄 MCP Server Integration

The MCP server for Graphiti is located at:
- Path: `/graphiti/mcp_server/`
- Main file: `graphiti_mcp_server.py`
- Config examples: `mcp_config_stdio_example.json`

This MCP server is shared with other agents working on the Graphiti project.