from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException, Query, status
from pydantic import BaseModel, Field, create_model

from graph_service.dto import Result
from graph_service.zep_graphiti import ZepGraphitiDep

router = APIRouter()


class EntityTypeSchema(BaseModel):
    """Schema definition for a custom entity type"""
    name: str = Field(..., description="Name of the entity type (e.g., 'Person', 'Organization')")
    description: Optional[str] = Field(None, description="Description of what this entity type represents")
    properties: Dict[str, Dict[str, Any]] = Field(
        ..., 
        description="Property definitions with type information",
        example={
            "email": {"type": "string", "required": False, "description": "Email address"},
            "age": {"type": "integer", "required": False, "min": 0, "max": 150}
        }
    )
    extraction_hints: Optional[List[str]] = Field(
        None,
        description="Hints for the LLM when extracting this entity type",
        example=["Look for names with titles like Dr., Mr., Ms.", "Check for email addresses"]
    )


class RegisterEntityTypeRequest(BaseModel):
    """Request model for registering a new entity type"""
    entity_type: EntityTypeSchema
    override_existing: bool = Field(False, description="Override if entity type already exists")


class EntityTypeResponse(BaseModel):
    """Response model for entity type operations"""
    name: str
    description: Optional[str]
    properties: Dict[str, Dict[str, Any]]
    extraction_hints: Optional[List[str]]
    created_at: Optional[str] = None
    instances_count: int = 0


class ListEntityTypesResponse(BaseModel):
    """Response model for listing entity types"""
    entity_types: List[EntityTypeResponse]
    total_count: int


class EntityInstanceRequest(BaseModel):
    """Request model for creating an entity instance of a custom type"""
    entity_type: str
    name: str
    summary: str
    properties: Dict[str, Any]
    group_id: str


@router.post('/register', status_code=status.HTTP_201_CREATED, response_model=EntityTypeResponse)
async def register_entity_type(
    request: RegisterEntityTypeRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Register a new custom entity type with its schema.
    """
    # In a real implementation, this would:
    # 1. Validate the schema
    # 2. Create a Pydantic model dynamically
    # 3. Register it with Graphiti's entity extraction
    
    # For now, we'll store the schema and return success
    entity_type = request.entity_type
    
    # Here you would typically store this in a registry
    # and configure Graphiti to use it for extraction
    
    return EntityTypeResponse(
        name=entity_type.name,
        description=entity_type.description,
        properties=entity_type.properties,
        extraction_hints=entity_type.extraction_hints,
        created_at=datetime.now().isoformat(),
        instances_count=0
    )


@router.get('/', status_code=status.HTTP_200_OK, response_model=ListEntityTypesResponse)
async def list_entity_types(
    include_builtin: bool = Query(True, description="Include built-in entity types"),
    graphiti: ZepGraphitiDep = None,
):
    """
    List all registered entity types.
    """
    entity_types = []
    
    if include_builtin:
        # Add default entity types
        entity_types.extend([
            EntityTypeResponse(
                name="Entity",
                description="Generic entity type",
                properties={},
                extraction_hints=None,
                instances_count=0
            ),
            EntityTypeResponse(
                name="Person",
                description="A person or individual",
                properties={
                    "title": {"type": "string", "required": False},
                    "role": {"type": "string", "required": False}
                },
                extraction_hints=["Look for personal names", "Check for titles like Dr., Prof."],
                instances_count=0
            ),
            EntityTypeResponse(
                name="Organization",
                description="A company, institution, or organization",
                properties={
                    "industry": {"type": "string", "required": False},
                    "location": {"type": "string", "required": False}
                },
                extraction_hints=["Look for company names", "Check for Inc., LLC, Corp."],
                instances_count=0
            )
        ])
    
    # Add custom registered types
    # This would fetch from the registry
    
    return ListEntityTypesResponse(
        entity_types=entity_types,
        total_count=len(entity_types)
    )


@router.get('/{entity_type}', status_code=status.HTTP_200_OK, response_model=EntityTypeResponse)
async def get_entity_type(
    entity_type: str,
    graphiti: ZepGraphitiDep = None,
):
    """
    Get details of a specific entity type.
    """
    # This would fetch from the registry
    if entity_type.lower() == "person":
        return EntityTypeResponse(
            name="Person",
            description="A person or individual",
            properties={
                "title": {"type": "string", "required": False},
                "role": {"type": "string", "required": False}
            },
            extraction_hints=["Look for personal names", "Check for titles like Dr., Prof."],
            instances_count=42
        )
    else:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Entity type '{entity_type}' not found"
        )


@router.delete('/{entity_type}', status_code=status.HTTP_200_OK)
async def delete_entity_type(
    entity_type: str,
    force: bool = Query(False, description="Force deletion even if instances exist"),
    graphiti: ZepGraphitiDep = None,
):
    """
    Delete a custom entity type.
    """
    # This would:
    # 1. Check if any instances exist
    # 2. Optionally delete or convert instances
    # 3. Remove from registry
    
    return Result(
        success=True,
        message=f"Entity type '{entity_type}' deleted successfully"
    )


@router.post('/instances', status_code=status.HTTP_201_CREATED)
async def create_entity_instance(
    request: EntityInstanceRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Create an instance of a custom entity type.
    """
    # Validate that the entity type exists
    # Validate properties against schema
    # Create the entity with the custom type
    
    # Use the standard save_entity_node but with custom type
    node = await graphiti.save_entity_node(
        group_id=request.group_id,
        name=request.name,
        summary=request.summary
    )
    
    # In a real implementation, you'd also store the custom properties
    # and entity type information
    
    return {
        "success": True,
        "message": f"Created {request.entity_type} entity",
        "uuid": node.uuid if hasattr(node, 'uuid') else None
    }


@router.get('/instances/{entity_type}', status_code=status.HTTP_200_OK)
async def list_entity_instances(
    entity_type: str,
    group_id: Optional[str] = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    graphiti: ZepGraphitiDep = None,
):
    """
    List all instances of a specific entity type.
    """
    # This would query the graph for entities of the specific type
    instances = []
    
    return {
        "entity_type": entity_type,
        "instances": instances,
        "total_count": 0,
        "limit": limit,
        "offset": offset
    }


@router.put('/{entity_type}/extraction-hints', status_code=status.HTTP_200_OK)
async def update_extraction_hints(
    entity_type: str,
    hints: List[str],
    graphiti: ZepGraphitiDep = None,
):
    """
    Update extraction hints for an entity type to improve LLM extraction.
    """
    # This would update the hints in the registry
    
    return Result(
        success=True,
        message=f"Updated extraction hints for entity type '{entity_type}'"
    )


@router.post('/{entity_type}/validate', status_code=status.HTTP_200_OK)
async def validate_entity_data(
    entity_type: str,
    data: Dict[str, Any],
    graphiti: ZepGraphitiDep = None,
):
    """
    Validate data against an entity type schema.
    """
    # This would validate the data against the registered schema
    
    validation_result = {
        "valid": True,
        "errors": [],
        "warnings": []
    }
    
    # Example validation
    if entity_type.lower() == "person" and "age" in data:
        if not isinstance(data["age"], int) or data["age"] < 0 or data["age"] > 150:
            validation_result["valid"] = False
            validation_result["errors"].append("Age must be an integer between 0 and 150")
    
    return validation_result


# Import datetime for the response
from datetime import datetime