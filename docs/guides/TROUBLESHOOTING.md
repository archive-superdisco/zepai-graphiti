# Troubleshooting Guide - Neo4j Graphiti

Common issues and solutions for the Neo4j Graphiti temporal knowledge graph system.

## 🔍 Diagnostic Commands

### Quick Health Check
```bash
# Check all components status
echo "=== Docker Status ==="
docker ps | grep neo4j

echo "=== MCP Server Status ==="  
claude mcp list | grep neo4j-graphiti

echo "=== Neo4j Connection ==="
docker exec neo4j-graphiti cypher-shell -u neo4j -p password "RETURN 'OK' as status"
```

## ❌ Common Issues

### 1. MCP Server Connection Failed

**Symptoms:**
- `claude mcp list` shows `✗ Failed to connect`
- Error messages about server timeout

**Solutions:**

#### A. Check Environment Variables
```bash
# Verify environment is correct
claude mcp get neo4j-graphiti
# Check that all required env vars are set
```

#### B. Test Server Manually
```bash
cd /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti/graphiti/mcp_server

# Run server directly to see error messages
NEO4J_URI=bolt://localhost:7687 \
NEO4J_USER=neo4j \
NEO4J_PASSWORD=password \
OPENAI_API_KEY=your_key_here \
uv run graphiti_mcp_server.py --transport stdio --model gpt-4o-mini
```

#### C. Re-add MCP Server
```bash
# Remove and re-add server
claude mcp remove "neo4j-graphiti" -s local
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

### 2. Neo4j Database Connection Issues

**Symptoms:**
- "Failed to connect to Neo4j" errors
- Connection timeout messages

**Solutions:**

#### A. Check Docker Container
```bash
# Verify container is running
docker ps | grep neo4j

# Check logs for errors
docker logs neo4j-graphiti

# Restart if needed
docker restart neo4j-graphiti
```

#### B. Verify Network Connectivity
```bash
# Test connection from host
telnet localhost 7687

# Test with cypher-shell
docker exec neo4j-graphiti cypher-shell -u neo4j -p password
```

#### C. Check Database Status
```bash
# Connect and check status
docker exec neo4j-graphiti cypher-shell -u neo4j -p password \
  "CALL dbms.components() YIELD name, versions, edition"
```

### 3. OpenAI API Issues

**Symptoms:**
- "API key not valid" errors
- Rate limit errors
- Model not found errors

**Solutions:**

#### A. Verify API Key
```bash
# Test API key directly
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer your_api_key_here"
```

#### B. Check Model Availability
```bash
# Verify gpt-4o-mini is available
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer your_api_key_here" | \
  grep "gpt-4o-mini"
```

#### C. Update API Key
```bash
# Update environment configuration
nano /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti/.env

# Re-add MCP server with new key
claude mcp remove "neo4j-graphiti" -s local
# ... then re-add with correct key
```

### 4. Python/uv Issues

**Symptoms:**
- "uv: command not found"
- Package installation failures
- Python version conflicts

**Solutions:**

#### A. Install/Update uv
```bash
# Install uv package manager
curl -LsSf https://astral.sh/uv/install.sh | sh

# Reload shell
source ~/.zshrc  # or ~/.bashrc
```

#### B. Check Python Version
```bash
# Verify Python version (3.10+ required)
python3 --version
uv python --version
```

#### C. Recreate Virtual Environment
```bash
cd graphiti/mcp_server
rm -rf .venv
uv sync --reinstall
```

### 5. Permission Issues

**Symptoms:**
- "Permission denied" errors
- File access issues

**Solutions:**

#### A. Check File Permissions
```bash
# Fix permissions
chmod -R 755 /Users/rdmtv/Documents/claydev-local/Neo4j/neo4j-graphiti
```

#### B. Docker Permission Issues
```bash
# Fix Docker volume permissions
docker exec -u root neo4j-graphiti chown -R neo4j:neo4j /data
```

## 🔧 Advanced Diagnostics

### Memory and Performance
```bash
# Check system resources
docker stats neo4j-graphiti

# Check Neo4j memory usage
docker exec neo4j-graphiti cat /var/lib/neo4j/conf/neo4j.conf | grep memory
```

### Network Debugging
```bash
# Check port binding
netstat -an | grep 7687
lsof -i :7687

# Test connectivity
nc -zv localhost 7687
```

### Log Analysis
```bash
# Neo4j logs
docker logs neo4j-graphiti --tail 100 -f

# MCP server logs (run server in debug mode)
cd graphiti/mcp_server
DEBUG=1 uv run graphiti_mcp_server.py --transport stdio --model gpt-4o-mini
```

## 🧪 Testing Solutions

### Integration Test Script
```bash
#!/bin/bash
# Save as test-full-stack.sh

echo "Testing Neo4j Graphiti Integration..."

# Test 1: Neo4j Connection
echo "1. Testing Neo4j..."
if docker exec neo4j-graphiti cypher-shell -u neo4j -p password "RETURN 1" > /dev/null 2>&1; then
    echo "✅ Neo4j: Connected"
else
    echo "❌ Neo4j: Failed"
    exit 1
fi

# Test 2: Python Environment
echo "2. Testing Python Environment..."
cd graphiti/mcp_server
if uv run --version > /dev/null 2>&1; then
    echo "✅ UV: Working"
else
    echo "❌ UV: Failed"
    exit 1
fi

# Test 3: MCP Server
echo "3. Testing MCP Server..."
if claude mcp list | grep "neo4j-graphiti.*✓" > /dev/null 2>&1; then
    echo "✅ MCP: Connected"
else
    echo "❌ MCP: Failed"
    exit 1
fi

echo "🎉 All tests passed!"
```

### Reset Everything
```bash
#!/bin/bash
# Save as reset-full-stack.sh

echo "Resetting Neo4j Graphiti stack..."

# Stop and remove Neo4j container
docker stop neo4j-graphiti
docker rm neo4j-graphiti

# Remove MCP server
claude mcp remove "neo4j-graphiti" -s local

# Clean Python environment
cd graphiti/mcp_server
rm -rf .venv

echo "Stack reset. Run setup again from SETUP_GUIDE.md"
```

## 📞 Getting Help

### Before Asking for Help
1. Run the diagnostic commands above
2. Check the error logs
3. Try the suggested solutions
4. Test with the integration script

### Where to Get Support
- **Claude Code Issues**: [docs.anthropic.com/claude-code](https://docs.anthropic.com/en/docs/claude-code)
- **Graphiti Issues**: [GitHub Issues](https://github.com/getzep/graphiti/issues)
- **Neo4j Issues**: [Neo4j Community](https://community.neo4j.com)

### Information to Include
When reporting issues, include:
- Operating system and version
- Docker version (`docker --version`)
- Claude Code version (`claude --version`)
- Error messages (exact text)
- Output from diagnostic commands
- Steps to reproduce the issue

---

💡 **Tip**: Most issues are related to environment variables or network connectivity. Start with the diagnostic commands to identify the root cause.