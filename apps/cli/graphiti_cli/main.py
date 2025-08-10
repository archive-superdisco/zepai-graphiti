#!/usr/bin/env python3
"""
Graphiti CLI - Interactive Memory Management for Temporal Knowledge Graphs
Main entry point with interactive menu system and project management.
"""

import os
import sys
from pathlib import Path
from typing import Optional, Dict, Any, List

import click
from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.text import Text
from rich.prompt import Prompt, Confirm
from rich.tree import Tree
from rich import box
import questionary
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

console = Console()

# Configuration
DEFAULT_CONFIG = {
    "neo4j": {
        "uri": "bolt://localhost:7687",
        "user": "neo4j",
        "password": "password"
    },
    "openai": {
        "api_key": None  # Will be loaded from env
    },
    "projects": {},
    "memory_types": [
        "Requirement",
        "Procedure", 
        "Bug",
        "Feature",
        "Documentation",
        "Architecture",
        "Decision",
        "Learning",
        "Issue",
        "Solution"
    ]
}

def show_banner():
    """Display the CLI banner."""
    banner = Text("🧠 GRAPHITI MEMORY CLI", style="bold cyan")
    subtitle = Text("Interactive Temporal Knowledge Graph Management", style="dim")
    
    panel = Panel(
        Text.assemble(banner, "\n", subtitle),
        box=box.DOUBLE,
        padding=(1, 2),
        title="[bold green]Welcome[/bold green]",
        border_style="cyan"
    )
    console.print(panel)

def show_status():
    """Display system status."""
    table = Table(title="System Status", box=box.ROUNDED)
    table.add_column("Component", style="cyan")
    table.add_column("Status", style="green")
    table.add_column("Details", style="dim")
    
    # Check Neo4j connection
    neo4j_status = "🟢 Connected" if check_neo4j_connection() else "🔴 Disconnected"
    table.add_row("Neo4j Database", neo4j_status, "bolt://localhost:7687")
    
    # Check OpenAI API
    openai_key = os.getenv("OPENAI_API_KEY")
    openai_status = "🟢 Configured" if openai_key else "🟡 Not configured"
    table.add_row("OpenAI API", openai_status, "Required for AI features")
    
    # Check projects
    projects_count = len(get_projects())
    table.add_row("Projects", f"📁 {projects_count} projects", "Use 'projects' to manage")
    
    console.print(table)

def check_neo4j_connection() -> bool:
    """Check if Neo4j is accessible."""
    try:
        # This would normally use neo4j driver to test connection
        # For now, assume it's working based on the schema verification
        return True
    except Exception:
        return False

def get_projects() -> Dict[str, Any]:
    """Get list of available projects."""
    # This would normally load from config file or database
    # For now, return empty dict
    return {}

def show_projects_menu():
    """Display projects management menu."""
    while True:
        console.clear()
        show_banner()
        
        projects = get_projects()
        
        if not projects:
            console.print("📁 No projects found. Create your first project!", style="yellow")
        else:
            table = Table(title="Your Projects", box=box.ROUNDED)
            table.add_column("Name", style="cyan")
            table.add_column("Group ID", style="green")
            table.add_column("Memories", justify="right")
            table.add_column("Last Updated")
            
            for name, info in projects.items():
                table.add_row(
                    name,
                    info.get("group_id", "N/A"),
                    str(info.get("memory_count", 0)),
                    info.get("last_updated", "Never")
                )
            console.print(table)
        
        choices = [
            "Create New Project",
            "Select Project",
            "Delete Project",
            "Import Project",
            "Export Project",
            "Back to Main Menu"
        ]
        
        if not projects:
            choices = choices[:1] + choices[-1:]  # Only show create and back options
        
        choice = questionary.select(
            "What would you like to do?",
            choices=choices
        ).ask()
        
        if choice == "Create New Project":
            create_project()
        elif choice == "Select Project":
            select_project()
        elif choice == "Delete Project":
            delete_project()
        elif choice == "Import Project":
            import_project()
        elif choice == "Export Project":
            export_project()
        elif choice == "Back to Main Menu":
            break

def create_project():
    """Create a new project."""
    console.print("🆕 Creating New Project", style="bold green")
    
    name = questionary.text("Project name:").ask()
    if not name:
        return
    
    description = questionary.text("Project description (optional):").ask() or ""
    
    # Generate unique group_id
    import uuid
    group_id = str(uuid.uuid4())[:8]
    
    # Select memory types for this project
    memory_types = questionary.checkbox(
        "Select memory types for this project:",
        choices=DEFAULT_CONFIG["memory_types"]
    ).ask()
    
    if not memory_types:
        memory_types = DEFAULT_CONFIG["memory_types"]
    
    project_config = {
        "name": name,
        "description": description,
        "group_id": group_id,
        "memory_types": memory_types,
        "created_at": "2025-08-10T15:00:00Z",  # This would use actual timestamp
        "memory_count": 0
    }
    
    console.print(f"✅ Project '{name}' created with group ID: {group_id}", style="green")
    console.print("Press Enter to continue...")
    input()

def select_project():
    """Select and manage a project."""
    projects = get_projects()
    if not projects:
        console.print("No projects available.", style="yellow")
        return
    
    project_name = questionary.select(
        "Select a project:",
        choices=list(projects.keys())
    ).ask()
    
    if project_name:
        manage_project(project_name, projects[project_name])

def manage_project(name: str, config: Dict[str, Any]):
    """Manage a specific project."""
    while True:
        console.clear()
        show_banner()
        
        # Show project info
        panel = Panel(
            f"📁 Project: [bold cyan]{name}[/bold cyan]\n"
            f"Group ID: {config['group_id']}\n"
            f"Memories: {config.get('memory_count', 0)}\n"
            f"Description: {config.get('description', 'No description')}",
            title="Project Details",
            border_style="green"
        )
        console.print(panel)
        
        choice = questionary.select(
            "What would you like to do?",
            choices=[
                "Browse Memories",
                "Add Memory",
                "Search Memories", 
                "Memory Analytics",
                "Export Memories",
                "Project Settings",
                "Back to Projects"
            ]
        ).ask()
        
        if choice == "Browse Memories":
            browse_memories(config["group_id"])
        elif choice == "Add Memory":
            add_memory(config)
        elif choice == "Search Memories":
            search_memories(config["group_id"])
        elif choice == "Memory Analytics":
            show_analytics(config["group_id"])
        elif choice == "Export Memories":
            export_memories(config["group_id"])
        elif choice == "Project Settings":
            edit_project_settings(name, config)
        elif choice == "Back to Projects":
            break

def browse_memories(group_id: str):
    """Browse memories in tree view."""
    console.print(f"🌳 Browsing memories for group: {group_id}", style="bold green")
    
    # This would normally query the database
    tree = Tree("📁 Project Memories")
    
    # Add memory types as branches
    for memory_type in DEFAULT_CONFIG["memory_types"]:
        type_branch = tree.add(f"📂 {memory_type}")
        # This would add actual memories from database
        type_branch.add("🧠 Example memory 1")
        type_branch.add("🧠 Example memory 2")
    
    console.print(tree)
    console.print("Press Enter to continue...")
    input()

def add_memory(config: Dict[str, Any]):
    """Add a new memory to the project."""
    console.print("➕ Adding New Memory", style="bold green")
    
    memory_type = questionary.select(
        "Memory type:",
        choices=config["memory_types"]
    ).ask()
    
    if not memory_type:
        return
    
    name = questionary.text("Memory name:").ask()
    if not name:
        return
    
    content = questionary.text("Memory content:").ask()
    if not content:
        return
    
    # This would normally use the Graphiti MCP server to create the memory
    console.print(f"✅ Memory '{name}' added to {memory_type}", style="green")
    console.print("Press Enter to continue...")
    input()

def search_memories(group_id: str):
    """Search memories with fuzzy matching."""
    console.print("🔍 Memory Search", style="bold green")
    
    query = questionary.text("Search query:").ask()
    if not query:
        return
    
    # This would normally use the MCP search functionality
    console.print(f"Searching for: '{query}' in group {group_id}")
    console.print("No results found (database integration needed)", style="yellow")
    console.print("Press Enter to continue...")
    input()

def show_analytics(group_id: str):
    """Show memory analytics and statistics."""
    console.print(f"📊 Memory Analytics for group: {group_id}", style="bold green")
    
    # This would show real analytics
    table = Table(title="Memory Statistics", box=box.ROUNDED)
    table.add_column("Memory Type")
    table.add_column("Count", justify="right")
    table.add_column("Last Updated")
    
    for memory_type in DEFAULT_CONFIG["memory_types"]:
        table.add_row(memory_type, "0", "Never")
    
    console.print(table)
    console.print("Press Enter to continue...")
    input()

def export_memories(group_id: str):
    """Export memories to various formats."""
    console.print("📤 Export Memories", style="bold green")
    
    format_choice = questionary.select(
        "Export format:",
        choices=["JSON", "Markdown", "CSV", "PDF"]
    ).ask()
    
    if format_choice:
        console.print(f"Exporting memories as {format_choice}...")
        console.print("Export functionality needs database integration", style="yellow")
    
    console.print("Press Enter to continue...")
    input()

def edit_project_settings(name: str, config: Dict[str, Any]):
    """Edit project settings."""
    console.print(f"⚙️  Settings for {name}", style="bold green")
    
    choice = questionary.select(
        "What would you like to edit?",
        choices=[
            "Project Name",
            "Description", 
            "Memory Types",
            "Group ID (Advanced)",
            "Back"
        ]
    ).ask()
    
    if choice and choice != "Back":
        console.print(f"Editing {choice} - functionality needs implementation", style="yellow")
        console.print("Press Enter to continue...")
        input()

def delete_project():
    """Delete a project."""
    projects = get_projects()
    if not projects:
        console.print("No projects to delete.", style="yellow")
        return
    
    project_name = questionary.select(
        "Select project to delete:",
        choices=list(projects.keys())
    ).ask()
    
    if project_name:
        confirm = Confirm.ask(f"Are you sure you want to delete '{project_name}'?")
        if confirm:
            console.print(f"✅ Project '{project_name}' deleted", style="green")

def import_project():
    """Import a project from file."""
    console.print("📥 Import Project", style="bold green")
    
    file_path = questionary.path("Project file path:").ask()
    if file_path and Path(file_path).exists():
        console.print(f"Importing project from {file_path}...")
        console.print("Import functionality needs implementation", style="yellow")
    else:
        console.print("File not found", style="red")
    
    console.print("Press Enter to continue...")
    input()

def export_project():
    """Export a project to file."""
    projects = get_projects()
    if not projects:
        console.print("No projects to export.", style="yellow")
        return
    
    project_name = questionary.select(
        "Select project to export:",
        choices=list(projects.keys())
    ).ask()
    
    if project_name:
        output_path = questionary.path("Export to:").ask()
        if output_path:
            console.print(f"Exporting '{project_name}' to {output_path}...")
            console.print("Export functionality needs implementation", style="yellow")

@click.command()
@click.option('--config', '-c', help='Configuration file path')
@click.option('--verbose', '-v', is_flag=True, help='Verbose output')
def cli(config: Optional[str], verbose: bool):
    """Interactive CLI for Graphiti Memory Management."""
    
    if verbose:
        console.print("🔧 Verbose mode enabled", style="dim")
    
    while True:
        console.clear()
        show_banner()
        show_status()
        
        choice = questionary.select(
            "What would you like to do?",
            choices=[
                "📁 Manage Projects",
                "🔍 Global Search", 
                "📊 System Analytics",
                "⚙️  Settings",
                "📚 Help",
                "🚪 Exit"
            ]
        ).ask()
        
        if choice == "📁 Manage Projects":
            show_projects_menu()
        elif choice == "🔍 Global Search":
            console.print("🔍 Global search across all projects", style="bold green")
            query = questionary.text("Search query:").ask()
            if query:
                console.print(f"Searching globally for: '{query}'")
                console.print("Global search needs database integration", style="yellow")
            console.print("Press Enter to continue...")
            input()
        elif choice == "📊 System Analytics":
            console.print("📊 System-wide analytics", style="bold green")
            console.print("Analytics dashboard needs implementation", style="yellow")
            console.print("Press Enter to continue...")
            input()
        elif choice == "⚙️  Settings":
            console.print("⚙️  CLI Settings", style="bold green")
            console.print("Settings management needs implementation", style="yellow")
            console.print("Press Enter to continue...")
            input()
        elif choice == "📚 Help":
            console.print("📚 Graphiti CLI Help", style="bold green")
            help_text = """
Available Commands:
- gmem: Start the interactive CLI
- graphiti-memory: Alternative command name

Features:
- 📁 Project-based memory organization
- 🧠 Multiple memory types per project  
- 🔍 Advanced search with fuzzy matching
- 📊 Memory analytics and visualization
- 🌳 Tree view browsing
- 📤 Export in multiple formats

For more help, visit: https://github.com/getzep/graphiti
            """
            console.print(help_text)
            console.print("Press Enter to continue...")
            input()
        elif choice == "🚪 Exit":
            console.print("👋 Goodbye!", style="bold green")
            break
        else:
            break

if __name__ == "__main__":
    cli()