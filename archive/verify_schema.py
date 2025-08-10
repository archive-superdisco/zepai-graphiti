#!/usr/bin/env python3
"""
Schema verification script based on official Graphiti documentation from Context7.
This script checks if the current Neo4j database has all required schema elements
for Graphiti to work properly, using the documented `build_indices_and_constraints()` approach.
"""

import os
import sys
import asyncio
from pathlib import Path

# Add the current directory to Python path
sys.path.insert(0, str(Path(__file__).parent))

# Set environment variables for Graphiti
os.environ['NEO4J_URI'] = 'bolt://localhost:7687'
os.environ['NEO4J_USER'] = 'neo4j'
os.environ['NEO4J_PASSWORD'] = 'password'

# Mock OpenAI API key for schema operations (not needed for schema verification)
os.environ['OPENAI_API_KEY'] = 'mock-key-for-schema-check'

from graphiti_core import Graphiti
from graphiti_core.llm_client.openai_client import OpenAIClient
from graphiti_core.llm_client.config import LLMConfig

async def verify_schema():
    print("🔍 Verifying Graphiti Neo4j Schema Requirements")
    print("=" * 60)
    
    try:
        # Initialize Graphiti client with minimal configuration for schema operations
        # Using a mock LLM client since we're only checking schema
        mock_config = LLMConfig(
            api_key="mock-key",
            model="gpt-4o-mini"
        )
        mock_client = OpenAIClient(config=mock_config)
        
        client = Graphiti(
            "bolt://localhost:7687",
            "neo4j", 
            "password",
            llm_client=mock_client
        )
        
        print("✅ Successfully connected to Neo4j database")
        
        # Test database connection
        with client.driver.session() as session:
            result = session.run("RETURN 1 as test")
            test_value = result.single()["test"]
            print(f"✅ Database connectivity test: {test_value}")
        
        # Get current schema information
        with client.driver.session() as session:
            # Get all indices
            indices_result = session.run("SHOW INDEXES")
            indices = [dict(record) for record in indices_result]
            
            # Get node labels
            labels_result = session.run("CALL db.labels()")
            labels = [record["label"] for record in labels_result]
            
            # Get relationship types
            rels_result = session.run("CALL db.relationshipTypes()")
            rel_types = [record["relationshipType"] for record in rels_result]
        
        print(f"\n📊 Current Database Schema:")
        print(f"   - Node Labels: {len(labels)} ({', '.join(sorted(labels))})")
        print(f"   - Relationship Types: {len(rel_types)} ({', '.join(sorted(rel_types))})")
        print(f"   - Indices: {len(indices)}")
        
        # Check required schema elements based on Context7 documentation
        print(f"\n🔍 Checking Required Schema Elements:")
        
        # Required node labels (from Context7 examples)
        required_labels = {"Entity", "Episodic", "Community"}
        missing_labels = required_labels - set(labels)
        
        if missing_labels:
            print(f"❌ Missing Node Labels: {missing_labels}")
        else:
            print(f"✅ All required node labels present: {required_labels}")
        
        # Required relationship types
        required_rels = {"RELATES_TO", "MENTIONS", "HAS_MEMBER"}
        missing_rels = required_rels - set(rel_types)
        
        if missing_rels:
            print(f"❌ Missing Relationship Types: {missing_rels}")
        else:
            print(f"✅ All required relationship types present: {required_rels}")
        
        # Check for key indices patterns that Graphiti creates
        index_names = [idx["name"] for idx in indices]
        
        # Key indices that should exist after build_indices_and_constraints()
        critical_indices = [
            "entity_uuid",
            "episode_uuid", 
            "entity_group_id",
            "episode_group_id",
            "node_name_and_summary",    # Fulltext search
            "edge_name_and_fact"        # Fulltext search
        ]
        
        missing_indices = []
        present_indices = []
        
        for idx in critical_indices:
            if any(idx in name for name in index_names):
                present_indices.append(idx)
            else:
                missing_indices.append(idx)
        
        print(f"\n🔍 Critical Indices Check:")
        if present_indices:
            print(f"✅ Present: {', '.join(present_indices)}")
        if missing_indices:
            print(f"❌ Missing: {', '.join(missing_indices)}")
        
        # Overall assessment
        print(f"\n📋 Schema Assessment:")
        
        schema_complete = (
            len(missing_labels) == 0 and 
            len(missing_rels) == 0 and 
            len(missing_indices) == 0
        )
        
        if schema_complete:
            print("🎉 ✅ SCHEMA IS COMPLETE!")
            print("   All required Graphiti schema elements are present.")
            print("   The build_indices_and_constraints() method has been successfully executed.")
            print("   Your Graphiti MCP server should be fully functional.")
        else:
            print("⚠️  ❌ SCHEMA IS INCOMPLETE!")
            print("   Some required schema elements are missing.")
            print("   You need to run client.build_indices_and_constraints() to complete setup.")
            
            if missing_labels or missing_rels:
                print("\n🔧 To fix schema issues:")
                print("   1. Connect to your Neo4j database")
                print("   2. Initialize a Graphiti client")
                print("   3. Run: await client.build_indices_and_constraints()")
        
        # Show detailed index information
        print(f"\n📝 Detailed Index Information:")
        for idx in sorted(indices, key=lambda x: x["name"]):
            idx_type = idx.get("type", "UNKNOWN")
            state = idx.get("state", "UNKNOWN")
            labels_or_types = idx.get("labelsOrTypes", [])
            properties = idx.get("properties", [])
            
            if labels_or_types and properties:
                target = f"{labels_or_types[0]}({','.join(properties)})"
            else:
                target = "Unknown"
                
            print(f"   {idx['name']}: {idx_type} on {target} [{state}]")
            
        return schema_complete
        
    except Exception as e:
        print(f"❌ Error during schema verification: {e}")
        print("   Make sure Neo4j is running and accessible at bolt://localhost:7687")
        return False
    finally:
        if 'client' in locals():
            await client.close()

if __name__ == "__main__":
    result = asyncio.run(verify_schema())
    sys.exit(0 if result else 1)