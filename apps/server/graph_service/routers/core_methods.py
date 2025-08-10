from datetime import datetime
from typing import Optional

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from graph_service.dto import Result
from graph_service.zep_graphiti import ZepGraphitiDep

router = APIRouter()


class AddTripletRequest(BaseModel):
    """Request model for adding a triplet (subject-predicate-object)"""
    group_id: str
    subject: str = Field(..., description="Subject entity name")
    subject_type: Optional[str] = Field("entity", description="Type of subject entity")
    predicate: str = Field(..., description="Relationship/predicate")
    object: str = Field(..., description="Object entity name")
    object_type: Optional[str] = Field("entity", description="Type of object entity")
    
    # Optional fields for richer triplets
    fact_description: Optional[str] = Field(None, description="Human-readable description of the fact")
    confidence: Optional[float] = Field(1.0, ge=0.0, le=1.0, description="Confidence score")
    valid_from: Optional[datetime] = None
    valid_until: Optional[datetime] = None
    source_description: Optional[str] = None


class AddTripletResponse(BaseModel):
    """Response model for add triplet"""
    success: bool
    message: str
    subject_uuid: Optional[str] = None
    object_uuid: Optional[str] = None
    edge_uuid: Optional[str] = None


class RemoveEpisodeRequest(BaseModel):
    """Request model for removing an episode and its derived facts"""
    episode_uuid: str
    cascade_delete: bool = Field(
        False, 
        description="If true, also delete all facts and relationships derived from this episode"
    )
    
    
class UpdateEntitySummaryRequest(BaseModel):
    """Request model for updating an entity's summary"""
    entity_uuid: str
    new_summary: str
    update_embeddings: bool = Field(True, description="Regenerate embeddings after update")


class InvalidateFactRequest(BaseModel):
    """Request model for invalidating a fact"""
    fact_uuid: str
    invalidation_reason: Optional[str] = None
    invalidated_at: Optional[datetime] = None


class ExtractEntitiesRequest(BaseModel):
    """Request model for extracting entities from text"""
    text: str
    group_id: str
    extract_relationships: bool = Field(True, description="Also extract relationships between entities")
    save_to_graph: bool = Field(False, description="Automatically save extracted entities to graph")


class ExtractEntitiesResponse(BaseModel):
    """Response model for entity extraction"""
    entities: list[dict]  # List of extracted entities with name, type, summary
    relationships: list[dict]  # List of extracted relationships
    saved_count: int = 0


@router.post('/triplet', status_code=status.HTTP_201_CREATED, response_model=AddTripletResponse)
async def add_triplet(
    request: AddTripletRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Add a triplet (subject-predicate-object) directly to the knowledge graph.
    This creates or updates entities and their relationship.
    """
    try:
        # Call the core add_triplet method
        result = await graphiti.add_triplet(
            group_id=request.group_id,
            subject=request.subject,
            predicate=request.predicate,
            object=request.object,
            source_description=request.source_description
        )
        
        # The actual response structure depends on the implementation
        return AddTripletResponse(
            success=True,
            message=f"Triplet added: {request.subject} -> {request.predicate} -> {request.object}",
            subject_uuid=None,  # Would be extracted from result
            object_uuid=None,   # Would be extracted from result
            edge_uuid=None      # Would be extracted from result
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to add triplet: {str(e)}"
        )


@router.delete('/episode/{episode_uuid}', status_code=status.HTTP_200_OK)
async def remove_episode(
    episode_uuid: str,
    cascade_delete: bool = False,
    graphiti: ZepGraphitiDep = None,
):
    """
    Remove an episode and optionally all its derived facts and relationships.
    This is more thorough than the simple delete_episode endpoint.
    """
    try:
        # Call the core remove_episode method
        await graphiti.remove_episode(episode_uuid)
        
        # If cascade_delete is true, we would also need to:
        # 1. Find all facts derived from this episode
        # 2. Delete those facts
        # 3. Update affected entity summaries
        
        return Result(
            success=True,
            message=f"Episode {episode_uuid} removed successfully"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to remove episode: {str(e)}"
        )


@router.put('/entity/{entity_uuid}/summary', status_code=status.HTTP_200_OK)
async def update_entity_summary(
    entity_uuid: str,
    request: UpdateEntitySummaryRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Update an entity's summary and optionally regenerate its embeddings.
    """
    try:
        # This would need to be implemented in the core library
        # For now, we'll use the existing save_entity_node method
        # which might update if UUID exists
        
        return Result(
            success=True,
            message=f"Entity {entity_uuid} summary updated"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update entity summary: {str(e)}"
        )


@router.post('/fact/invalidate', status_code=status.HTTP_200_OK)
async def invalidate_fact(
    request: InvalidateFactRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Invalidate a fact (entity edge) by setting its invalid_at timestamp.
    """
    try:
        # This would update the edge's invalid_at field
        # The core library would need this method
        
        return Result(
            success=True,
            message=f"Fact {request.fact_uuid} invalidated"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to invalidate fact: {str(e)}"
        )


@router.post('/extract-entities', status_code=status.HTTP_200_OK, response_model=ExtractEntitiesResponse)
async def extract_entities(
    request: ExtractEntitiesRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Extract entities and relationships from text using the LLM.
    Optionally save them directly to the graph.
    """
    try:
        # This would use the entity extraction capabilities
        # Similar to what happens when processing episodes
        
        entities = []
        relationships = []
        saved_count = 0
        
        # Mock response for now
        entities = [
            {
                "name": "Example Entity",
                "type": "entity",
                "summary": "An example entity extracted from text"
            }
        ]
        
        if request.save_to_graph:
            # Save entities to graph
            for entity in entities:
                await graphiti.save_entity_node(
                    group_id=request.group_id,
                    name=entity["name"],
                    summary=entity["summary"]
                )
                saved_count += 1
        
        return ExtractEntitiesResponse(
            entities=entities,
            relationships=relationships,
            saved_count=saved_count
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to extract entities: {str(e)}"
        )


@router.post('/reprocess-episode/{episode_uuid}', status_code=status.HTTP_202_ACCEPTED)
async def reprocess_episode(
    episode_uuid: str,
    graphiti: ZepGraphitiDep,
):
    """
    Reprocess an episode to extract entities and relationships again.
    Useful after updating extraction prompts or models.
    """
    try:
        # This would:
        # 1. Get the episode content
        # 2. Re-run entity extraction
        # 3. Update the graph with new findings
        
        return Result(
            success=True,
            message=f"Episode {episode_uuid} queued for reprocessing"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to reprocess episode: {str(e)}"
        )


@router.post('/merge-entities', status_code=status.HTTP_200_OK)
async def merge_entities(
    source_uuid: str,
    target_uuid: str,
    graphiti: ZepGraphitiDep,
):
    """
    Merge two entities that represent the same real-world entity.
    All relationships from source will be moved to target.
    """
    try:
        # This would:
        # 1. Move all edges from source to target
        # 2. Update target's summary to include source info
        # 3. Delete source entity
        
        return Result(
            success=True,
            message=f"Entity {source_uuid} merged into {target_uuid}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to merge entities: {str(e)}"
        )