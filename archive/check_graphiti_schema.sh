#!/bin/bash
# Schema verification script based on official Graphiti documentation from Context7
# This checks if build_indices_and_constraints() has been properly executed

echo "🔍 Verifying Graphiti Neo4j Schema Requirements"
echo "============================================================"

# Test database connectivity
echo "📡 Testing database connectivity..."
if docker exec neo4j-graphiti cypher-shell -u neo4j -p password "RETURN 1 as test" > /dev/null 2>&1; then
    echo "✅ Successfully connected to Neo4j database"
else
    echo "❌ Cannot connect to Neo4j database"
    exit 1
fi

# Check Neo4j version
echo ""
echo "🔍 Checking Neo4j Version..."
VERSION=$(docker exec neo4j-graphiti cypher-shell -u neo4j -p password "CALL dbms.components() YIELD name, versions WHERE name = 'Neo4j Kernel' RETURN versions[0] as version" --format plain 2>/dev/null | tail -n +2 | head -n 1)
echo "   Neo4j Version: $VERSION"

if [[ "$VERSION" < "5.26" ]]; then
    echo "⚠️  Warning: Graphiti requires Neo4j 5.26+, you have $VERSION"
else
    echo "✅ Neo4j version meets requirements (5.26+)"
fi

# Get current schema information
echo ""
echo "📊 Current Database Schema:"

# Node labels
LABELS=$(docker exec neo4j-graphiti cypher-shell -u neo4j -p password "CALL db.labels()" --format plain 2>/dev/null | tail -n +2)
LABEL_COUNT=$(echo "$LABELS" | wc -l)
echo "   Node Labels ($LABEL_COUNT): $(echo $LABELS | tr '\n' ', ' | sed 's/, $//')"

# Relationship types
RELS=$(docker exec neo4j-graphiti cypher-shell -u neo4j -p password "CALL db.relationshipTypes()" --format plain 2>/dev/null | tail -n +2)
REL_COUNT=$(echo "$RELS" | wc -l)
echo "   Relationship Types ($REL_COUNT): $(echo $RELS | tr '\n' ', ' | sed 's/, $//')"

# Index count
INDEX_COUNT=$(docker exec neo4j-graphiti cypher-shell -u neo4j -p password "SHOW INDEXES" --format plain 2>/dev/null | tail -n +2 | wc -l)
echo "   Indices: $INDEX_COUNT total"

echo ""
echo "🔍 Checking Required Schema Elements (per Context7 docs):"

# Check required node labels based on Context7 documentation
echo ""
echo "📋 Node Labels Check:"
REQUIRED_LABELS=("Entity" "Episodic" "Community")
ALL_LABELS_PRESENT=true

for label in "${REQUIRED_LABELS[@]}"; do
    if echo "$LABELS" | grep -q "^$label$"; then
        echo "   ✅ $label"
    else
        echo "   ❌ $label (MISSING)"
        ALL_LABELS_PRESENT=false
    fi
done

# Check required relationship types
echo ""
echo "🔗 Relationship Types Check:"
REQUIRED_RELS=("RELATES_TO" "MENTIONS" "HAS_MEMBER")
ALL_RELS_PRESENT=true

for rel in "${REQUIRED_RELS[@]}"; do
    if echo "$RELS" | grep -q "^$rel$"; then
        echo "   ✅ $rel"
    else
        echo "   ❌ $rel (MISSING)"
        ALL_RELS_PRESENT=false
    fi
done

# Check critical indices that should exist after build_indices_and_constraints()
echo ""
echo "📇 Critical Indices Check:"
INDEX_NAMES=$(docker exec neo4j-graphiti cypher-shell -u neo4j -p password "SHOW INDEXES" --format plain 2>/dev/null | tail -n +2 | awk -F'|' '{print $2}' | tr -d ' ')

CRITICAL_INDICES=(
    "entity_uuid"
    "episode_uuid"
    "entity_group_id"
    "episode_group_id"
    "node_name_and_summary"
    "edge_name_and_fact"
)

ALL_INDICES_PRESENT=true

for index in "${CRITICAL_INDICES[@]}"; do
    if echo "$INDEX_NAMES" | grep -q "$index"; then
        echo "   ✅ $index pattern found"
    else
        echo "   ❌ $index pattern (MISSING)"
        ALL_INDICES_PRESENT=false
    fi
done

# Check for fulltext indices specifically (most important for Graphiti functionality)
echo ""
echo "🔍 Fulltext Search Indices (Critical for Graphiti):"
FULLTEXT_COUNT=$(docker exec neo4j-graphiti cypher-shell -u neo4j -p password "SHOW INDEXES" --format plain 2>/dev/null | grep -i fulltext | wc -l)
echo "   Found $FULLTEXT_COUNT fulltext indices"

if [ "$FULLTEXT_COUNT" -ge 2 ]; then
    echo "   ✅ Sufficient fulltext indices for node and edge search"
    FULLTEXT_OK=true
else
    echo "   ❌ Insufficient fulltext indices (need at least 2: nodes and edges)"
    FULLTEXT_OK=false
fi

# Overall assessment based on Context7 documentation requirements
echo ""
echo "📋 Schema Assessment (Based on Official Graphiti Documentation):"
echo ""

if [ "$ALL_LABELS_PRESENT" = true ] && [ "$ALL_RELS_PRESENT" = true ] && [ "$ALL_INDICES_PRESENT" = true ] && [ "$FULLTEXT_OK" = true ]; then
    echo "🎉 ✅ SCHEMA IS COMPLETE!"
    echo ""
    echo "   ✓ All required node labels present"
    echo "   ✓ All required relationship types present" 
    echo "   ✓ All critical indices present"
    echo "   ✓ Fulltext search indices configured"
    echo ""
    echo "   🔧 STATUS: build_indices_and_constraints() has been successfully executed"
    echo "   🚀 Your Graphiti MCP server should be fully functional!"
    
    # Test MCP server functionality
    echo ""
    echo "🧪 Testing MCP Server Functionality..."
    if claude mcp list | grep -q "neo4j-graphiti.*✓"; then
        echo "   ✅ MCP server is connected and ready"
    else
        echo "   ⚠️  MCP server connection issue (but schema is complete)"
    fi
    
    exit 0
else
    echo "⚠️  ❌ SCHEMA IS INCOMPLETE!"
    echo ""
    
    if [ "$ALL_LABELS_PRESENT" = false ]; then
        echo "   ❌ Missing required node labels"
    fi
    if [ "$ALL_RELS_PRESENT" = false ]; then
        echo "   ❌ Missing required relationship types"
    fi
    if [ "$ALL_INDICES_PRESENT" = false ]; then
        echo "   ❌ Missing critical indices"
    fi
    if [ "$FULLTEXT_OK" = false ]; then
        echo "   ❌ Missing fulltext search indices"
    fi
    
    echo ""
    echo "🔧 TO FIX:"
    echo "   Based on Context7 documentation, you need to run:"
    echo ""
    echo "   1. Initialize a Graphiti client:"
    echo "      from graphiti_core import Graphiti"
    echo "      client = Graphiti('bolt://localhost:7687', 'neo4j', 'password')"
    echo ""
    echo "   2. Build indices and constraints:"
    echo "      await client.build_indices_and_constraints()"
    echo ""
    echo "   This will create all necessary schema elements for Graphiti to function properly."
    
    exit 1
fi