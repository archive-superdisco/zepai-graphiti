"""Data models for Graphiti CLI."""

from datetime import datetime
from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field
import uuid

class Memory(BaseModel):
    """Individual memory/entity model."""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    content: str
    memory_type: str
    project_group_id: str
    tags: List[str] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    entity_uuid: Optional[str] = None  # Graphiti entity UUID
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class Project(BaseModel):
    """Project model with memory organization."""
    name: str
    description: str = ""
    group_id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    memory_types: List[str] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    memory_count: int = 0
    settings: Dict[str, Any] = Field(default_factory=dict)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class SearchResult(BaseModel):
    """Search result model."""
    memory: Memory
    score: float
    snippet: str = ""
    highlights: List[str] = Field(default_factory=list)

class MemoryTemplate(BaseModel):
    """Template for creating memories of specific types."""
    name: str
    description: str
    memory_type: str
    required_fields: List[str] = Field(default_factory=list)
    optional_fields: List[str] = Field(default_factory=list)
    default_tags: List[str] = Field(default_factory=list)
    content_template: str = ""
    color: str = "white"
    icon: str = "🧠"

class AnalyticsData(BaseModel):
    """Analytics data for dashboards."""
    total_memories: int = 0
    memories_by_type: Dict[str, int] = Field(default_factory=dict)
    memories_by_project: Dict[str, int] = Field(default_factory=dict)
    recent_activity: List[Dict[str, Any]] = Field(default_factory=list)
    top_tags: List[Dict[str, Any]] = Field(default_factory=list)
    created_today: int = 0
    created_this_week: int = 0
    created_this_month: int = 0

class ExportOptions(BaseModel):
    """Options for exporting memories."""
    format: str = "json"  # json, markdown, csv, pdf
    include_metadata: bool = True
    include_tags: bool = True
    group_by: Optional[str] = None  # type, project, date
    filter_types: List[str] = Field(default_factory=list)
    date_range: Optional[Dict[str, datetime]] = None

class ImportOptions(BaseModel):
    """Options for importing memories."""
    format: str = "json"
    merge_strategy: str = "skip"  # skip, overwrite, merge
    default_project: Optional[str] = None
    default_memory_type: str = "Learning"
    auto_tag: bool = True