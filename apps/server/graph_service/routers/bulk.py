import asyncio
from datetime import datetime
from typing import Dict, List, Optional, Any
from uuid import uuid4

from fastapi import APIRouter, status
from graphiti_core.nodes import EpisodeType  # type: ignore
from pydantic import BaseModel, Field

from graph_service.dto import Message
from graph_service.zep_graphiti import ZepGraphitiDep

router = APIRouter()


class BulkEpisode(BaseModel):
    """Episode data for bulk operations"""
    uuid: Optional[str] = Field(None, description="Optional UUID, will be generated if not provided")
    name: str
    content: str
    source_description: Optional[str] = None
    reference_time: Optional[datetime] = None
    episode_type: Optional[str] = "message"


class BulkEpisodesRequest(BaseModel):
    """Request model for bulk episode operations"""
    group_id: str
    episodes: List[BulkEpisode]
    batch_size: int = Field(10, ge=1, le=100, description="Number of episodes to process in parallel")


class BulkEpisodesResponse(BaseModel):
    """Response model for bulk episode operations"""
    success: bool
    total_episodes: int
    successful: int
    failed: int
    errors: List[Dict[str, Any]] = []


class BulkEntityNode(BaseModel):
    """Entity node data for bulk operations"""
    uuid: Optional[str] = None
    name: str
    summary: str
    entity_type: Optional[str] = "entity"


class BulkEntityNodesRequest(BaseModel):
    """Request model for bulk entity node operations"""
    group_id: str
    entities: List[BulkEntityNode]
    batch_size: int = Field(10, ge=1, le=100, description="Number of entities to process in parallel")


class BulkEntityNodesResponse(BaseModel):
    """Response model for bulk entity node operations"""
    success: bool
    total_entities: int
    successful: int
    failed: int
    errors: List[Dict[str, Any]] = []
    created_uuids: List[str] = []


class BulkDeleteRequest(BaseModel):
    """Request model for bulk delete operations"""
    uuids: List[str]
    entity_type: str = Field(..., description="Type of entities to delete: 'episode' or 'entity'")


class BulkDeleteResponse(BaseModel):
    """Response model for bulk delete operations"""
    success: bool
    total_requested: int
    deleted: int
    failed: int
    errors: List[Dict[str, str]] = []


@router.post('/episodes', status_code=status.HTTP_202_ACCEPTED, response_model=BulkEpisodesResponse)
async def bulk_add_episodes(
    request: BulkEpisodesRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Add multiple episodes in bulk with configurable batch processing.
    """
    successful = 0
    failed = 0
    errors = []
    
    # Process episodes in batches
    for i in range(0, len(request.episodes), request.batch_size):
        batch = request.episodes[i:i + request.batch_size]
        
        # Create tasks for parallel processing
        tasks = []
        for episode in batch:
            task = process_single_episode(graphiti, request.group_id, episode)
            tasks.append(task)
        
        # Execute batch
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Process results
        for idx, result in enumerate(results):
            if isinstance(result, Exception):
                failed += 1
                errors.append({
                    "episode_index": i + idx,
                    "episode_name": batch[idx].name,
                    "error": str(result)
                })
            else:
                successful += 1
    
    return BulkEpisodesResponse(
        success=failed == 0,
        total_episodes=len(request.episodes),
        successful=successful,
        failed=failed,
        errors=errors
    )


async def process_single_episode(graphiti: ZepGraphitiDep, group_id: str, episode: BulkEpisode):
    """Process a single episode"""
    episode_type_enum = EpisodeType[episode.episode_type] if episode.episode_type else EpisodeType.message
    
    return await graphiti.add_episode(
        uuid=episode.uuid or str(uuid4()),
        group_id=group_id,
        name=episode.name,
        episode_body=episode.content,
        reference_time=episode.reference_time or datetime.now(),
        source=episode_type_enum,
        source_description=episode.source_description
    )


@router.post('/entity-nodes', status_code=status.HTTP_201_CREATED, response_model=BulkEntityNodesResponse)
async def bulk_add_entity_nodes(
    request: BulkEntityNodesRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Add multiple entity nodes in bulk with configurable batch processing.
    """
    successful = 0
    failed = 0
    errors = []
    created_uuids = []
    
    # Process entities in batches
    for i in range(0, len(request.entities), request.batch_size):
        batch = request.entities[i:i + request.batch_size]
        
        # Create tasks for parallel processing
        tasks = []
        for entity in batch:
            task = process_single_entity(graphiti, request.group_id, entity)
            tasks.append(task)
        
        # Execute batch
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Process results
        for idx, result in enumerate(results):
            if isinstance(result, Exception):
                failed += 1
                errors.append({
                    "entity_index": i + idx,
                    "entity_name": batch[idx].name,
                    "error": str(result)
                })
            else:
                successful += 1
                if hasattr(result, 'uuid'):
                    created_uuids.append(result.uuid)
    
    return BulkEntityNodesResponse(
        success=failed == 0,
        total_entities=len(request.entities),
        successful=successful,
        failed=failed,
        errors=errors,
        created_uuids=created_uuids
    )


async def process_single_entity(graphiti: ZepGraphitiDep, group_id: str, entity: BulkEntityNode):
    """Process a single entity node"""
    return await graphiti.save_entity_node(
        uuid=entity.uuid or str(uuid4()),
        group_id=group_id,
        name=entity.name,
        summary=entity.summary
    )


@router.delete('/delete', status_code=status.HTTP_200_OK, response_model=BulkDeleteResponse)
async def bulk_delete(
    request: BulkDeleteRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Delete multiple episodes or entity nodes in bulk.
    """
    deleted = 0
    failed = 0
    errors = []
    
    for uuid in request.uuids:
        try:
            if request.entity_type == 'episode':
                await graphiti.delete_episodic_node(uuid)
            elif request.entity_type == 'entity':
                # Assuming there's a delete method for entity nodes
                # This might need to be implemented in the core library
                await graphiti.delete_entity_node(uuid)
            else:
                raise ValueError(f"Unknown entity type: {request.entity_type}")
            deleted += 1
        except Exception as e:
            failed += 1
            errors.append({
                "uuid": uuid,
                "error": str(e)
            })
    
    return BulkDeleteResponse(
        success=failed == 0,
        total_requested=len(request.uuids),
        deleted=deleted,
        failed=failed,
        errors=errors
    )


@router.post('/messages', status_code=status.HTTP_202_ACCEPTED)
async def bulk_add_messages(
    group_id: str,
    messages: List[Message],
    batch_size: int = 10,
    graphiti: ZepGraphitiDep = None,
):
    """
    Add multiple messages in bulk (similar to single message endpoint but optimized).
    """
    # Convert messages to episodes
    episodes = []
    for msg in messages:
        episodes.append(BulkEpisode(
            name=msg.name or f"Message from {msg.role}",
            content=f'{msg.role or ""}({msg.role_type}): {msg.content}',
            source_description=msg.source_description,
            reference_time=msg.timestamp,
            episode_type="message"
        ))
    
    # Use the bulk episodes endpoint
    request = BulkEpisodesRequest(
        group_id=group_id,
        episodes=episodes,
        batch_size=batch_size
    )
    
    return await bulk_add_episodes(request, graphiti)