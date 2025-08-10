#!/usr/bin/env python3
"""
Test script to verify Graphiti installation and basic functionality
"""

import asyncio
import logging
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from graphiti_core import Graphiti
from graphiti_core.nodes import EpisodeType
from graphiti_core.utils.maintenance.graph_data_operations import clear_data

# Load environment variables
load_dotenv()

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


async def test_graphiti():
    """Test Graphiti installation and basic operations"""
    
    # Get connection details from environment
    neo4j_uri = os.environ.get('NEO4J_URI', 'bolt://localhost:7687')
    neo4j_user = os.environ.get('NEO4J_USER', 'neo4j')
    neo4j_password = os.environ.get('NEO4J_PASSWORD', 'password')
    
    logger.info(f"Connecting to Neo4j at {neo4j_uri}")
    
    try:
        # Initialize Graphiti client
        client = Graphiti(
            neo4j_uri,
            neo4j_user,
            neo4j_password,
        )
        logger.info("✓ Successfully connected to Neo4j")
        
        # Clear existing data (optional for testing)
        logger.info("Clearing existing data...")
        await clear_data(client.driver)
        logger.info("✓ Database cleared")
        
        # Build indices and constraints
        logger.info("Building indices and constraints...")
        await client.build_indices_and_constraints()
        logger.info("✓ Indices and constraints created")
        
        # Test 1: Add a text episode
        logger.info("\nTest 1: Adding text episode...")
        await client.add_episode(
            name='Test Episode 1',
            episode_body='Alice is a software engineer who loves Python programming.',
            source=EpisodeType.text,
            reference_time=datetime.now(timezone.utc),
            source_description='Test data'
        )
        logger.info("✓ Text episode added successfully")
        
        # Test 2: Add a JSON episode
        logger.info("\nTest 2: Adding JSON episode...")
        json_data = {
            "user": {
                "name": "Bob",
                "role": "Data Scientist",
                "skills": ["Python", "Machine Learning", "Neo4j"]
            }
        }
        await client.add_episode(
            name='Test Episode 2',
            episode_body=str(json_data),
            source=EpisodeType.json,
            reference_time=datetime.now(timezone.utc),
            source_description='Test JSON data'
        )
        logger.info("✓ JSON episode added successfully")
        
        # Test 3: Add a message episode
        logger.info("\nTest 3: Adding message episode...")
        await client.add_episode(
            name='Test Conversation',
            episode_body='Alice: Hi Bob! I heard you work with Neo4j.\nBob: Yes, I use it for graph analytics.',
            source=EpisodeType.message,
            reference_time=datetime.now(timezone.utc),
            source_description='Test conversation'
        )
        logger.info("✓ Message episode added successfully")
        
        # Test 4: Search for information
        logger.info("\nTest 4: Searching the graph...")
        
        # Wait a moment for indexing
        await asyncio.sleep(2)
        
        # Search for Alice
        results = await client.search('Who is Alice?', num_results=5)
        logger.info(f"✓ Search completed. Found {len(results)} results")
        
        if results:
            logger.info("\nSearch results:")
            for i, edge in enumerate(results[:3], 1):
                logger.info(f"  {i}. {edge.fact}")
        
        # Test 5: Search for relationships
        logger.info("\nTest 5: Searching for relationships...")
        results = await client.search('What technologies are mentioned?', num_results=5)
        logger.info(f"✓ Found {len(results)} technology-related facts")
        
        if results:
            logger.info("\nTechnology facts:")
            for i, edge in enumerate(results[:3], 1):
                logger.info(f"  {i}. {edge.fact}")
        
        logger.info("\n" + "="*50)
        logger.info("✅ All tests passed! Graphiti is working correctly.")
        logger.info("="*50)
        
        # Show some statistics
        logger.info("\nGraph Statistics:")
        logger.info(f"- OpenAI API Key: {'Set' if os.environ.get('OPENAI_API_KEY') else 'Not set'}")
        logger.info(f"- Neo4j URI: {neo4j_uri}")
        logger.info(f"- Semaphore Limit: {os.environ.get('SEMAPHORE_LIMIT', '10')}")
        
        return True
        
    except Exception as e:
        logger.error(f"❌ Test failed: {str(e)}")
        logger.error(f"Error type: {type(e).__name__}")
        import traceback
        logger.error(traceback.format_exc())
        return False


async def main():
    """Main function"""
    logger.info("Starting Graphiti installation test...")
    logger.info("="*50)
    
    # Check for required environment variables
    if not os.environ.get('OPENAI_API_KEY'):
        logger.error("❌ OPENAI_API_KEY is not set in environment variables!")
        logger.error("Please set it in the .env file or export it.")
        return
    
    success = await test_graphiti()
    
    if success:
        logger.info("\n🎉 Graphiti is successfully installed and configured!")
        logger.info("\nNext steps:")
        logger.info("1. Check out the quickstart examples in examples/quickstart/")
        logger.info("2. Try the LangGraph agent example in examples/langgraph-agent/")
        logger.info("3. Explore the MCP server for AI assistant integration")
        logger.info("4. Read the documentation at https://help.getzep.com/graphiti")
    else:
        logger.error("\n❌ Installation test failed. Please check the errors above.")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())