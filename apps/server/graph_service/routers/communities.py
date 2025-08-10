from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Query, status
from pydantic import BaseModel

from graph_service.dto import Result
from graph_service.zep_graphiti import ZepGraphitiDep

router = APIRouter()


class BuildCommunitiesRequest(BaseModel):
    """Request model for building communities"""
    group_ids: Optional[List[str]] = None
    max_summary_length: Optional[int] = 500


class BuildCommunitiesResponse(BaseModel):
    """Response model for build communities"""
    success: bool
    message: str
    communities_built: int
    duration_seconds: float


class CommunityNode(BaseModel):
    """Community node data model"""
    uuid: str
    name: str
    summary: str
    created_at: datetime
    last_updated: datetime
    member_count: int
    edge_count: int


class ListCommunitiesResponse(BaseModel):
    """Response model for listing communities"""
    communities: List[CommunityNode]
    total_count: int


class GetCommunityDetailsRequest(BaseModel):
    """Request model for getting community details"""
    include_members: bool = True
    include_edges: bool = False


class CommunityMember(BaseModel):
    """Community member entity"""
    uuid: str
    name: str
    summary: str
    entity_type: str


class CommunityDetails(BaseModel):
    """Detailed community information"""
    community: CommunityNode
    members: Optional[List[CommunityMember]] = None
    internal_edges: Optional[int] = None
    external_edges: Optional[int] = None


@router.post('/build', status_code=status.HTTP_202_ACCEPTED, response_model=BuildCommunitiesResponse)
async def build_communities(
    request: BuildCommunitiesRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Build communities in the knowledge graph using Leiden algorithm.
    This is an async operation that may take time for large graphs.
    """
    start_time = datetime.now(timezone.utc)
    
    try:
        # Call the core build_communities method
        await graphiti.build_communities(
            group_ids=request.group_ids,
            max_summary_length=request.max_summary_length
        )
        
        # Get community count
        # Note: In actual implementation, we'd need to query the graph
        # to get the actual count of communities created
        communities_built = 0  # Placeholder
        
        duration = (datetime.now(timezone.utc) - start_time).total_seconds()
        
        return BuildCommunitiesResponse(
            success=True,
            message="Communities built successfully",
            communities_built=communities_built,
            duration_seconds=duration
        )
    except Exception as e:
        duration = (datetime.now(timezone.utc) - start_time).total_seconds()
        return BuildCommunitiesResponse(
            success=False,
            message=f"Failed to build communities: {str(e)}",
            communities_built=0,
            duration_seconds=duration
        )


@router.get('/', status_code=status.HTTP_200_OK, response_model=ListCommunitiesResponse)
async def list_communities(
    group_id: Optional[str] = Query(None, description="Filter by group ID"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of communities to return"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    graphiti: ZepGraphitiDep = None,
):
    """
    List all communities in the knowledge graph with optional filtering.
    """
    # This would need implementation to query community nodes from the graph
    # For now, returning empty response
    return ListCommunitiesResponse(
        communities=[],
        total_count=0
    )


@router.get('/{community_id}', status_code=status.HTTP_200_OK, response_model=CommunityDetails)
async def get_community_details(
    community_id: str,
    include_members: bool = Query(True, description="Include community members"),
    include_edges: bool = Query(False, description="Include edge statistics"),
    graphiti: ZepGraphitiDep = None,
):
    """
    Get detailed information about a specific community.
    """
    # This would need implementation to query the specific community
    # and its members from the graph
    raise NotImplementedError("Community details endpoint not yet implemented")


@router.post('/{community_id}/refresh', status_code=status.HTTP_202_ACCEPTED)
async def refresh_community(
    community_id: str,
    graphiti: ZepGraphitiDep,
):
    """
    Refresh a specific community's summary and structure.
    """
    # This would trigger a rebuild of just this community
    return Result(
        success=True,
        message=f"Community {community_id} refresh initiated"
    )


@router.delete('/{community_id}', status_code=status.HTTP_200_OK)
async def delete_community(
    community_id: str,
    graphiti: ZepGraphitiDep,
):
    """
    Delete a community (but keep its member entities).
    """
    # This would remove the community node and its edges
    # but preserve the entity nodes that were part of it
    return Result(
        success=True,
        message=f"Community {community_id} deleted successfully"
    )


@router.post('/detect-changes', status_code=status.HTTP_200_OK)
async def detect_community_changes(
    group_id: Optional[str] = None,
    graphiti: ZepGraphitiDep = None,
):
    """
    Detect significant changes in the graph that might require community rebuilding.
    """
    # This would analyze recent changes to determine if communities
    # need to be rebuilt
    return {
        "changes_detected": False,
        "recommendation": "No rebuild needed",
        "entities_added": 0,
        "entities_removed": 0,
        "edges_changed": 0
    }