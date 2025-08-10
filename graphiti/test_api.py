#!/usr/bin/env python3
"""
Test script for the Graphiti REST API
"""

import requests
import json
from datetime import datetime, timezone

API_BASE = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    response = requests.get(f"{API_BASE}/healthcheck")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_add_episode():
    """Test adding an episode via API"""
    print("\nTesting add episode endpoint...")
    
    episode_data = {
        "name": "API Test Episode",
        "episode_body": "This is a test episode from the REST API. Alice works at Tech Corp as a software engineer.",
        "reference_time": datetime.now(timezone.utc).isoformat(),
        "source": "text",
        "source_description": "API Test"
    }
    
    response = requests.post(
        f"{API_BASE}/v1/episodes",
        json=episode_data
    )
    
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    return response.status_code == 200

def test_search():
    """Test search endpoint"""
    print("\nTesting search endpoint...")
    
    search_data = {
        "query": "Who is Alice?",
        "num_results": 5
    }
    
    response = requests.post(
        f"{API_BASE}/v1/search",
        json=search_data
    )
    
    print(f"Status: {response.status_code}")
    results = response.json()
    print(f"Found {len(results.get('edges', []))} results")
    
    for i, edge in enumerate(results.get('edges', [])[:3], 1):
        print(f"\n{i}. {edge.get('fact', 'N/A')}")
        print(f"   UUID: {edge.get('uuid', 'N/A')}")
    
    return response.status_code == 200

def test_node_search():
    """Test node search endpoint"""
    print("\nTesting node search endpoint...")
    
    search_data = {
        "query": "Tech Corp",
        "limit": 5
    }
    
    response = requests.post(
        f"{API_BASE}/v1/nodes/search",
        json=search_data
    )
    
    print(f"Status: {response.status_code}")
    results = response.json()
    print(f"Found {len(results.get('nodes', []))} nodes")
    
    for i, node in enumerate(results.get('nodes', [])[:3], 1):
        print(f"\n{i}. Name: {node.get('name', 'N/A')}")
        print(f"   UUID: {node.get('uuid', 'N/A')}")
        print(f"   Summary: {node.get('summary', 'N/A')[:100]}...")
    
    return response.status_code == 200

def main():
    """Run all API tests"""
    print("=== Testing Graphiti REST API ===\n")
    
    tests = [
        ("Health Check", test_health),
        ("Add Episode", test_add_episode),
        ("Search", test_search),
        ("Node Search", test_node_search),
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
    
    print(f"\n{'='*40}")
    print(f"Tests passed: {passed}/{len(tests)}")
    
    if passed == len(tests):
        print("✅ All API tests passed!")
    else:
        print("❌ Some tests failed")

if __name__ == "__main__":
    main()