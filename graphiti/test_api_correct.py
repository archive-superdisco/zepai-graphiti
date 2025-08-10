#!/usr/bin/env python3
"""
Test script for the Graphiti REST API with correct endpoints
"""

import requests
import json
from datetime import datetime, timezone
import time

API_BASE = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    response = requests.get(f"{API_BASE}/healthcheck")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_add_messages():
    """Test adding messages via API"""
    print("\nTesting add messages endpoint...")
    
    messages_data = {
        "group_id": "test-group-001",
        "messages": [
            {
                "uuid": "msg-001",
                "name": "Test Message 1",
                "role": "user",
                "role_type": "user",
                "content": "Hi, I'm Bob and I work at TechCorp as a data scientist.",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "source_description": "API Test"
            },
            {
                "uuid": "msg-002",
                "name": "Test Message 2",
                "role": "assistant",
                "role_type": "assistant",
                "content": "Nice to meet you Bob! Data science is an exciting field.",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "source_description": "API Test"
            }
        ]
    }
    
    response = requests.post(
        f"{API_BASE}/messages",
        json=messages_data
    )
    
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 202

def test_search():
    """Test search endpoint"""
    print("\nTesting search endpoint...")
    
    # Wait a bit for processing
    time.sleep(3)
    
    search_data = {
        "query": "Who is Bob and what does he do?",
        "group_ids": ["test-group-001"],
        "max_facts": 10
    }
    
    response = requests.post(
        f"{API_BASE}/search",
        json=search_data
    )
    
    print(f"Status: {response.status_code}")
    results = response.json()
    print(f"Found {len(results.get('facts', []))} facts")
    
    for i, fact in enumerate(results.get('facts', [])[:3], 1):
        print(f"\n{i}. {fact.get('fact', 'N/A')}")
        print(f"   UUID: {fact.get('uuid', 'N/A')}")
        print(f"   Importance: {fact.get('importance', 'N/A')}")
    
    return response.status_code == 200

def test_get_episodes():
    """Test get episodes endpoint"""
    print("\nTesting get episodes endpoint...")
    
    response = requests.get(
        f"{API_BASE}/episodes/test-group-001",
        params={"last_n": 5}
    )
    
    print(f"Status: {response.status_code}")
    episodes = response.json()
    print(f"Found {len(episodes)} episodes")
    
    for i, episode in enumerate(episodes[:2], 1):
        print(f"\n{i}. Name: {episode.get('name', 'N/A')}")
        print(f"   Content: {episode.get('content', 'N/A')[:100]}...")
        print(f"   Source: {episode.get('source', 'N/A')}")
    
    return response.status_code == 200

def test_add_entity_node():
    """Test adding an entity node"""
    print("\nTesting add entity node endpoint...")
    
    entity_data = {
        "uuid": "entity-001",
        "group_id": "test-group-001",
        "name": "TechCorp",
        "summary": "A technology company where Bob works as a data scientist"
    }
    
    response = requests.post(
        f"{API_BASE}/entity-node",
        json=entity_data
    )
    
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 201

def test_get_memory():
    """Test get memory endpoint"""
    print("\nTesting get memory endpoint...")
    
    memory_data = {
        "group_id": "test-group-001",
        "center_node_uuid": "entity-001",
        "messages": [
            {
                "role": "user",
                "role_type": "user",
                "content": "Tell me about Bob"
            }
        ],
        "max_facts": 10
    }
    
    response = requests.post(
        f"{API_BASE}/get-memory",
        json=memory_data
    )
    
    print(f"Status: {response.status_code}")
    results = response.json()
    print(f"Found {len(results.get('facts', []))} facts")
    
    for i, fact in enumerate(results.get('facts', [])[:3], 1):
        print(f"\n{i}. {fact.get('fact', 'N/A')}")
    
    return response.status_code == 200

def main():
    """Run all API tests"""
    print("=== Testing Graphiti REST API (Correct Endpoints) ===\n")
    
    tests = [
        ("Health Check", test_health),
        ("Add Messages", test_add_messages),
        ("Search", test_search),
        ("Get Episodes", test_get_episodes),
        ("Add Entity Node", test_add_entity_node),
        ("Get Memory", test_get_memory),
    ]
    
    passed = 0
    for test_name, test_func in tests:
        try:
            if test_func():
                print(f"\n✅ {test_name} passed")
                passed += 1
            else:
                print(f"\n❌ {test_name} failed")
        except Exception as e:
            print(f"\n❌ {test_name} failed with error: {str(e)}")
    
    print(f"\n{'='*50}")
    print(f"Tests passed: {passed}/{len(tests)}")
    
    if passed == len(tests):
        print("✅ All API tests passed!")
    else:
        print("❌ Some tests failed")

if __name__ == "__main__":
    main()