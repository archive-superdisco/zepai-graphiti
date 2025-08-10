#!/bin/bash
# Start all Neo4j Graphiti services

set -e

echo "🚀 Starting Neo4j Graphiti Services..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop first."
    exit 1
fi

# Start Neo4j container if not running
if ! docker ps | grep -q neo4j-graphiti; then
    echo "📊 Starting Neo4j database..."
    
    if docker ps -a | grep -q neo4j-graphiti; then
        # Container exists but is stopped - start it
        echo "   Found existing neo4j-graphiti container, starting..."
        docker start neo4j-graphiti
    else
        # Create new container only if none exists
        echo "   Creating new neo4j-graphiti container..."
        docker run -d \
          --name neo4j-graphiti \
          -p 7474:7474 -p 7687:7687 \
          -e NEO4J_AUTH=neo4j/password \
          -e NEO4J_PLUGINS='["apoc"]' \
          -v neo4j_graphiti_data:/data \
          -v neo4j_graphiti_logs:/logs \
          --restart unless-stopped \
          neo4j:5.26.2
        echo "   ⚠️  Created new container - previous data may not be available"
    fi
    
    echo "⏳ Waiting for Neo4j to be ready..."
    for i in {1..30}; do
        if docker exec neo4j-graphiti cypher-shell -u neo4j -p password "RETURN 1" > /dev/null 2>&1; then
            echo "✅ Neo4j is ready!"
            break
        fi
        if [ $i -eq 30 ]; then
            echo "❌ Neo4j failed to start within 30 seconds"
            exit 1
        fi
        sleep 1
    done
else
    echo "✅ Neo4j is already running"
fi

# Check MCP server status
echo "🔌 Checking MCP server..."
if claude mcp list | grep -q "neo4j-graphiti.*✓"; then
    echo "✅ MCP server is connected"
else
    echo "⚠️  MCP server is not connected. You may need to add it:"
    echo "   Run: claude mcp add neo4j-graphiti [with appropriate arguments]"
fi

# Display service URLs
echo ""
echo "🌐 Service URLs:"
echo "   Neo4j Browser: http://localhost:7474"
echo "   Neo4j Bolt:    bolt://localhost:7687"
echo "   Credentials:   neo4j / password"
echo ""

# Optional: Start FastAPI server
if [ "$1" == "--with-api" ]; then
    echo "🔧 Starting FastAPI server..."
    cd graphiti/server
    uv run uvicorn graph_service.main:app --host 0.0.0.0 --port 8080 &
    echo "   FastAPI:       http://localhost:8080"
fi

# Optional: Start React frontend
if [ "$1" == "--with-frontend" ]; then
    echo "🎨 Starting React frontend..."
    cd graphiti/frontend
    npm run dev &
    echo "   Frontend:      http://localhost:5173"
fi

echo "🎉 All services are ready!"
echo ""
echo "💡 Next steps:"
echo "   1. Open Claude Code and test the neo4j-graphiti MCP server"
echo "   2. Try: 'Add this to the knowledge graph: Hello World'"
echo "   3. Visit http://localhost:7474 to explore the Neo4j database"