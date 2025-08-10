#!/usr/bin/env python3
"""
Test the full message flow to ensure facts are being created
"""

import requests
import json
from datetime import datetime, timezone
import time
import uuid

API_BASE = "http://localhost:8000"

def test_full_flow():
    """Test the complete flow of adding messages and verifying facts are created"""
    
    # Generate unique IDs for this test
    group_id = f"test-flow-{uuid.uuid4().hex[:8]}"
    
    print(f"=== Testing Full Message Flow with group_id: {group_id} ===\n")
    
    # Step 1: Add messages
    print("1. Adding messages...")
    messages_data = {
        "group_id": group_id,
        "messages": [
            {
                "name": f"Message about Alice",
                "role": "user",
                "role_type": "user",
                "content": "Hi, I'm Alice and I work at TechStartup as a software engineer specializing in machine learning.",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "source_description": "Test Flow"
            },
            {
                "name": f"Response about Alice",
                "role": "assistant", 
                "role_type": "assistant",
                "content": "Nice to meet you Alice! Machine learning is a fascinating field. What kind of ML projects are you working on at TechStartup?",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "source_description": "Test Flow"
            }
        ]
    }
    
    response = requests.post(f"{API_BASE}/messages", json=messages_data)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    if response.status_code != 202:
        print("❌ Failed to add messages")
        return False
    
    # Step 2: Wait for processing
    print("\n2. Waiting for async processing...")
    time.sleep(15)  # Give more time for async processing and LLM extraction
    
    # Step 3: Check episodes were created
    print("\n3. Checking episodes...")
    response = requests.get(f"{API_BASE}/episodes/{group_id}", params={"last_n": 5})
    print(f"Status: {response.status_code}")
    episodes = response.json()
    print(f"Found {len(episodes)} episodes")
    
    for i, episode in enumerate(episodes, 1):
        print(f"\nEpisode {i}:")
        print(f"  UUID: {episode.get('uuid', 'N/A')}")
        print(f"  Content: {episode.get('content', 'N/A')[:100]}...")
    
    # Step 4: Search for facts
    print("\n4. Searching for facts...")
    search_data = {
        "query": "Alice software engineer TechStartup machine learning",
        "group_ids": [group_id],
        "max_facts": 10
    }
    
    response = requests.post(f"{API_BASE}/search", json=search_data)
    print(f"Status: {response.status_code}")
    results = response.json()
    facts = results.get('facts', [])
    print(f"Found {len(facts)} facts")
    
    for i, fact in enumerate(facts, 1):
        print(f"\nFact {i}:")
        print(f"  {fact.get('fact', 'N/A')}")
        print(f"  UUID: {fact.get('uuid', 'N/A')}")
    
    # Step 5: Try a more general search
    print("\n5. Trying general search...")
    search_data = {
        "query": "Who works at TechStartup?",
        "group_ids": [group_id],
        "max_facts": 10
    }
    
    response = requests.post(f"{API_BASE}/search", json=search_data)
    results = response.json()
    facts = results.get('facts', [])
    print(f"Found {len(facts)} facts for general search")
    
    # Summary
    print(f"\n{'='*50}")
    if len(episodes) > 0:
        print("✅ Episodes created successfully")
    else:
        print("❌ No episodes created")
    
    if len(facts) > 0:
        print("✅ Facts extracted and searchable")
    else:
        print("❌ No facts found - messages may not be processing correctly")
    
    return len(episodes) > 0 and len(facts) > 0

if __name__ == "__main__":
    success = test_full_flow()
    if not success:
        print("\n⚠️  Full flow test failed - check async processing and LLM extraction")