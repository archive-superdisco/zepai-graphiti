#!/usr/bin/env python3
"""
Test script to interact with the Graphiti API
"""
import requests
import json
from datetime import datetime

# API base URL
BASE_URL = "http://localhost:8000"

def add_message(content, role="user", role_type="user"):
    """Add a message to the knowledge graph"""
    url = f"{BASE_URL}/messages"
    payload = {
        "group_id": "test-group",
        "messages": [
            {
                "content": content,
                "role_type": role_type,
                "role": role,
                "timestamp": datetime.now().isoformat()
            }
        ]
    }
    
    response = requests.post(url, json=payload)
    print(f"Add message response: {response.status_code}")
    if response.status_code == 202:
        print(f"Success: {response.json()['message']}")
    elif response.status_code != 200:
        print(f"Error: {response.text}")
    return response.json()

def search_graph(query):
    """Search the knowledge graph"""
    url = f"{BASE_URL}/search"
    payload = {
        "group_id": "test-group",
        "query": query
    }
    
    response = requests.post(url, json=payload)
    print(f"\nSearch results for '{query}':")
    return response.json()

def get_memory(group_id="test-group"):
    """Get memory/facts from the graph"""
    url = f"{BASE_URL}/get-memory"
    payload = {"group_id": group_id}
    
    response = requests.post(url, json=payload)
    print(f"\nMemory for group '{group_id}':")
    if response.status_code != 200:
        print(f"Error: {response.text}")
    return response.json() if response.status_code == 200 else None

if __name__ == "__main__":
    import time
    
    # Test adding messages
    print("Adding test messages to Graphiti...")
    add_message("Alice is a software engineer at TechCorp. She specializes in Python and machine learning.")
    add_message("Bob is the CTO of TechCorp. He has been with the company for 10 years.")
    add_message("Alice and Bob are working on a new AI project together.")
    
    # Wait for async processing
    print("\nWaiting for messages to be processed...")
    time.sleep(5)
    
    # Test searching
    results = search_graph("Who works at TechCorp?")
    print(json.dumps(results, indent=2))
    
    # Get episodes to see what was stored
    print("\nGetting episodes for group 'test-group':")
    episodes_url = f"{BASE_URL}/episodes/test-group"
    episodes_response = requests.get(episodes_url)
    if episodes_response.status_code == 200:
        episodes = episodes_response.json()
        print(f"Found {len(episodes.get('episodes', []))} episodes")
        for ep in episodes.get('episodes', [])[:3]:  # Show first 3
            print(f"- {ep.get('name', 'Unnamed')}: {ep.get('content', '')[:100]}...")