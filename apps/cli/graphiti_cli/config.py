"""Configuration management for Graphiti CLI."""

import os
import json
from pathlib import Path
from typing import Dict, Any, Optional, List
from dataclasses import dataclass, asdict
from pydantic import BaseModel, Field
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class Neo4jConfig(BaseModel):
    """Neo4j database configuration."""
    uri: str = Field(default="bolt://localhost:7687")
    user: str = Field(default="neo4j")
    password: str = Field(default="password")

class OpenAIConfig(BaseModel):
    """OpenAI API configuration."""
    api_key: Optional[str] = Field(default=None)
    model: str = Field(default="gpt-4o-mini")

class ProjectConfig(BaseModel):
    """Individual project configuration."""
    name: str
    description: str = ""
    group_id: str
    memory_types: List[str] = Field(default_factory=list)
    created_at: str
    last_updated: str = ""
    memory_count: int = 0
    tags: List[str] = Field(default_factory=list)

class CLIConfig(BaseModel):
    """Main CLI configuration."""
    neo4j: Neo4jConfig = Field(default_factory=Neo4jConfig)
    openai: OpenAIConfig = Field(default_factory=OpenAIConfig)
    projects: Dict[str, ProjectConfig] = Field(default_factory=dict)
    memory_types: List[str] = Field(default_factory=lambda: [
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
    ])
    default_export_format: str = Field(default="json")
    max_search_results: int = Field(default=50)
    enable_analytics: bool = Field(default=True)
    color_theme: str = Field(default="default")

class ConfigManager:
    """Manages CLI configuration loading and saving."""
    
    def __init__(self, config_path: Optional[str] = None):
        self.config_path = Path(config_path) if config_path else self._get_default_config_path()
        self._ensure_config_dir()
        self.config = self._load_config()
    
    def _get_default_config_path(self) -> Path:
        """Get default configuration file path."""
        config_dir = Path.home() / ".config" / "graphiti-cli"
        return config_dir / "config.json"
    
    def _ensure_config_dir(self):
        """Ensure configuration directory exists."""
        self.config_path.parent.mkdir(parents=True, exist_ok=True)
    
    def _load_config(self) -> CLIConfig:
        """Load configuration from file or create default."""
        if self.config_path.exists():
            try:
                with open(self.config_path, 'r') as f:
                    data = json.load(f)
                return CLIConfig.model_validate(data)
            except Exception as e:
                print(f"Warning: Could not load config file: {e}")
                return self._create_default_config()
        else:
            return self._create_default_config()
    
    def _create_default_config(self) -> CLIConfig:
        """Create default configuration with environment variables."""
        neo4j_config = Neo4jConfig(
            uri=os.getenv("NEO4J_URI", "bolt://localhost:7687"),
            user=os.getenv("NEO4J_USER", "neo4j"),
            password=os.getenv("NEO4J_PASSWORD", "password")
        )
        
        openai_config = OpenAIConfig(
            api_key=os.getenv("OPENAI_API_KEY"),
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        )
        
        config = CLIConfig(
            neo4j=neo4j_config,
            openai=openai_config
        )
        
        # Save the default config
        self.save_config(config)
        return config
    
    def save_config(self, config: Optional[CLIConfig] = None):
        """Save configuration to file."""
        if config is None:
            config = self.config
        
        try:
            with open(self.config_path, 'w') as f:
                json.dump(config.model_dump(), f, indent=2)
        except Exception as e:
            print(f"Warning: Could not save config file: {e}")
    
    def get_config(self) -> CLIConfig:
        """Get current configuration."""
        return self.config
    
    def update_config(self, **kwargs):
        """Update configuration with new values."""
        data = self.config.model_dump()
        for key, value in kwargs.items():
            if '.' in key:
                # Handle nested keys like 'neo4j.password'
                parts = key.split('.')
                current = data
                for part in parts[:-1]:
                    current = current.setdefault(part, {})
                current[parts[-1]] = value
            else:
                data[key] = value
        
        self.config = CLIConfig.model_validate(data)
        self.save_config()
    
    def add_project(self, project: ProjectConfig):
        """Add a new project to configuration."""
        self.config.projects[project.name] = project
        self.save_config()
    
    def remove_project(self, project_name: str):
        """Remove a project from configuration."""
        if project_name in self.config.projects:
            del self.config.projects[project_name]
            self.save_config()
    
    def get_project(self, project_name: str) -> Optional[ProjectConfig]:
        """Get project configuration by name."""
        return self.config.projects.get(project_name)
    
    def list_projects(self) -> List[str]:
        """List all project names."""
        return list(self.config.projects.keys())
    
    def update_project(self, project_name: str, **kwargs):
        """Update project configuration."""
        if project_name in self.config.projects:
            project = self.config.projects[project_name]
            for key, value in kwargs.items():
                if hasattr(project, key):
                    setattr(project, key, value)
            self.save_config()

# Memory type templates
MEMORY_TYPE_TEMPLATES = {
    "Requirement": {
        "description": "System requirements and specifications",
        "fields": ["priority", "status", "source", "acceptance_criteria"],
        "color": "blue",
        "icon": "📋"
    },
    "Procedure": {
        "description": "Step-by-step processes and workflows",
        "fields": ["steps", "prerequisites", "expected_outcome"],
        "color": "green", 
        "icon": "📝"
    },
    "Bug": {
        "description": "Bug reports and fixes",
        "fields": ["severity", "status", "reproduction_steps", "fix_description"],
        "color": "red",
        "icon": "🐛"
    },
    "Feature": {
        "description": "Feature descriptions and implementations",
        "fields": ["priority", "status", "user_story", "acceptance_criteria"],
        "color": "purple",
        "icon": "⭐"
    },
    "Documentation": {
        "description": "Documentation and guides",
        "fields": ["type", "audience", "last_reviewed"],
        "color": "cyan",
        "icon": "📚"
    },
    "Architecture": {
        "description": "System architecture decisions",
        "fields": ["components", "rationale", "alternatives_considered"],
        "color": "orange",
        "icon": "🏗️"
    },
    "Decision": {
        "description": "Important project decisions",
        "fields": ["context", "decision", "consequences", "stakeholders"],
        "color": "yellow",
        "icon": "⚖️"
    },
    "Learning": {
        "description": "Lessons learned and insights", 
        "fields": ["context", "lesson", "application"],
        "color": "bright_green",
        "icon": "💡"
    },
    "Issue": {
        "description": "Problems and their solutions",
        "fields": ["problem", "impact", "resolution", "prevention"],
        "color": "bright_red",
        "icon": "❌"
    },
    "Solution": {
        "description": "Solution patterns and approaches",
        "fields": ["problem_context", "solution", "benefits", "tradeoffs"],
        "color": "bright_blue",
        "icon": "✅"
    }
}

def get_memory_template(memory_type: str) -> Dict[str, Any]:
    """Get template for a specific memory type."""
    return MEMORY_TYPE_TEMPLATES.get(memory_type, {
        "description": f"{memory_type} memory",
        "fields": ["content"],
        "color": "white",
        "icon": "🧠"
    })

# Global config instance
_config_manager = None

def get_config_manager(config_path: Optional[str] = None) -> ConfigManager:
    """Get global configuration manager instance."""
    global _config_manager
    if _config_manager is None:
        _config_manager = ConfigManager(config_path)
    return _config_manager