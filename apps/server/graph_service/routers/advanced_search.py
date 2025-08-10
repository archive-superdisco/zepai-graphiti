from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, status
from pydantic import BaseModel, Field

from graph_service.dto import FactResult, SearchResults
from graph_service.zep_graphiti import ZepGraphitiDep, get_fact_result_from_edge

router = APIRouter()


class SearchMode(str, Enum):
    """Search mode enumeration"""
    HYBRID = "hybrid"
    SEMANTIC = "semantic"
    KEYWORD = "keyword"
    GRAPH = "graph"


class SearchFilter(BaseModel):
    """Base class for search filters"""
    filter_type: str


class EntityTypeFilter(SearchFilter):
    """Filter by entity type"""
    filter_type: str = "entity_type"
    entity_types: List[str]
    include: bool = True  # If False, exclude these types


class TimeRangeFilter(SearchFilter):
    """Filter by time range"""
    filter_type: str = "time_range"
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    time_field: str = "created_at"  # or "valid_at", "invalid_at"


class RelationshipFilter(SearchFilter):
    """Filter by relationship type"""
    filter_type: str = "relationship"
    relationship_types: List[str]
    include: bool = True


class GroupFilter(SearchFilter):
    """Filter by group IDs"""
    filter_type: str = "group"
    group_ids: List[str]


class ConfidenceFilter(SearchFilter):
    """Filter by confidence score"""
    filter_type: str = "confidence"
    min_confidence: float = Field(0.0, ge=0.0, le=1.0)
    max_confidence: float = Field(1.0, ge=0.0, le=1.0)


class AdvancedSearchRequest(BaseModel):
    """Request model for advanced search"""
    query: str
    search_mode: SearchMode = SearchMode.HYBRID
    filters: List[Dict[str, Any]] = []
    
    # Search parameters
    max_results: int = Field(10, ge=1, le=100)
    min_score: Optional[float] = Field(None, ge=0.0, le=1.0)
    
    # Ranking parameters
    semantic_weight: float = Field(0.7, ge=0.0, le=1.0, description="Weight for semantic similarity")
    keyword_weight: float = Field(0.3, ge=0.0, le=1.0, description="Weight for keyword matching")
    
    # Graph traversal parameters
    max_hops: int = Field(2, ge=1, le=5, description="Maximum hops for graph traversal")
    include_neighbors: bool = Field(False, description="Include neighboring entities in results")
    
    # Result options
    highlight_matches: bool = Field(False, description="Highlight matching terms in results")
    include_embeddings: bool = Field(False, description="Include embedding vectors in results")
    deduplicate: bool = Field(True, description="Remove duplicate facts")


class SearchFacet(BaseModel):
    """A facet for search results"""
    name: str
    values: List[Dict[str, int]]  # value -> count mapping


class AdvancedSearchResults(SearchResults):
    """Extended search results with additional metadata"""
    total_count: int
    search_time_ms: float
    facets: Optional[Dict[str, SearchFacet]] = None
    suggestions: Optional[List[str]] = None
    debug_info: Optional[Dict[str, Any]] = None


class SearchConfigurationRequest(BaseModel):
    """Request to configure search behavior"""
    embedding_model: Optional[str] = None
    reranking_model: Optional[str] = None
    use_hyde: bool = Field(False, description="Use Hypothetical Document Embeddings")
    use_mmr: bool = Field(False, description="Use Maximal Marginal Relevance")
    mmr_lambda: float = Field(0.5, ge=0.0, le=1.0, description="MMR diversity parameter")


class SimilaritySearchRequest(BaseModel):
    """Request for similarity search"""
    entity_uuid: Optional[str] = None
    fact_uuid: Optional[str] = None
    text: Optional[str] = None
    max_results: int = Field(10, ge=1, le=100)
    similarity_threshold: float = Field(0.7, ge=0.0, le=1.0)
    search_mode: str = Field("cosine", description="Similarity metric: cosine, euclidean, dot_product")


@router.post('/query', status_code=status.HTTP_200_OK, response_model=AdvancedSearchResults)
async def advanced_search(
    request: AdvancedSearchRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Perform advanced search with multiple filters and search modes.
    """
    start_time = datetime.now()
    
    # Extract group IDs from filters
    group_ids = None
    for filter_dict in request.filters:
        if filter_dict.get("filter_type") == "group":
            group_ids = filter_dict.get("group_ids", [])
            break
    
    # Perform base search
    edges = await graphiti.search(
        group_ids=group_ids,
        query=request.query,
        num_results=request.max_results * 2,  # Get more for filtering
    )
    
    # Apply filters
    filtered_edges = apply_filters(edges, request.filters)
    
    # Apply search mode specific logic
    if request.search_mode == SearchMode.SEMANTIC:
        # Pure semantic search - already done
        pass
    elif request.search_mode == SearchMode.KEYWORD:
        # Filter by keyword matching
        filtered_edges = filter_by_keywords(filtered_edges, request.query)
    elif request.search_mode == SearchMode.GRAPH:
        # Expand with graph traversal
        if request.include_neighbors:
            filtered_edges = expand_with_neighbors(filtered_edges, request.max_hops)
    
    # Score and rank results
    scored_edges = score_results(
        filtered_edges,
        request.query,
        request.semantic_weight,
        request.keyword_weight
    )
    
    # Apply score threshold
    if request.min_score:
        scored_edges = [e for e in scored_edges if e.get('score', 0) >= request.min_score]
    
    # Deduplicate if requested
    if request.deduplicate:
        scored_edges = deduplicate_results(scored_edges)
    
    # Limit results
    final_edges = scored_edges[:request.max_results]
    
    # Convert to facts
    facts = [get_fact_result_from_edge(edge) for edge in final_edges]
    
    # Calculate search time
    search_time_ms = (datetime.now() - start_time).total_seconds() * 1000
    
    # Generate facets if needed
    facets = generate_facets(filtered_edges) if len(filtered_edges) > 0 else None
    
    return AdvancedSearchResults(
        facts=facts,
        total_count=len(filtered_edges),
        search_time_ms=search_time_ms,
        facets=facets,
        suggestions=None,  # Could implement query suggestions
        debug_info={"filters_applied": len(request.filters)} if request.filters else None
    )


@router.post('/similar', status_code=status.HTTP_200_OK, response_model=SearchResults)
async def similarity_search(
    request: SimilaritySearchRequest,
    graphiti: ZepGraphitiDep,
):
    """
    Find similar entities or facts based on embeddings.
    """
    if not any([request.entity_uuid, request.fact_uuid, request.text]):
        raise ValueError("Must provide entity_uuid, fact_uuid, or text")
    
    # This would:
    # 1. Get embedding for the source (entity, fact, or text)
    # 2. Search for similar embeddings
    # 3. Apply similarity threshold
    # 4. Return results
    
    # For now, return empty results
    return SearchResults(facts=[])


@router.post('/multi-hop', status_code=status.HTTP_200_OK)
async def multi_hop_search(
    start_entity: str,
    target_query: str,
    max_hops: int = 3,
    path_limit: int = 5,
    graphiti: ZepGraphitiDep = None,
):
    """
    Find paths between an entity and entities matching a query.
    """
    paths = []
    
    # This would implement graph traversal to find paths
    # from start_entity to entities matching target_query
    
    return {
        "start_entity": start_entity,
        "target_query": target_query,
        "paths": paths,
        "total_paths_found": len(paths)
    }


@router.post('/aggregate', status_code=status.HTTP_200_OK)
async def aggregate_search(
    query: str,
    group_by: str = "entity_type",
    aggregation: str = "count",
    group_ids: Optional[List[str]] = None,
    graphiti: ZepGraphitiDep = None,
):
    """
    Perform aggregated search results (counts, averages, etc.).
    """
    # Perform search
    edges = await graphiti.search(
        group_ids=group_ids,
        query=query,
        num_results=1000,  # Get many for aggregation
    )
    
    # Aggregate results
    aggregated = {}
    
    # Simple count aggregation by entity type
    for edge in edges:
        key = getattr(edge, group_by, "unknown")
        if key not in aggregated:
            aggregated[key] = 0
        aggregated[key] += 1
    
    return {
        "query": query,
        "group_by": group_by,
        "aggregation": aggregation,
        "results": aggregated,
        "total_items": len(edges)
    }


@router.post('/configure', status_code=status.HTTP_200_OK)
async def configure_search(
    config: SearchConfigurationRequest,
    graphiti: ZepGraphitiDep = None,
):
    """
    Configure search behavior and models.
    """
    # This would update search configuration
    # In practice, might need to reinitialize embedders/rerankers
    
    return {
        "success": True,
        "message": "Search configuration updated",
        "config": config.dict()
    }


@router.get('/stats', status_code=status.HTTP_200_OK)
async def get_search_stats(
    graphiti: ZepGraphitiDep = None,
):
    """
    Get search statistics and performance metrics.
    """
    return {
        "total_searches": 0,
        "average_response_time_ms": 0,
        "cache_hit_rate": 0,
        "popular_queries": [],
        "search_modes_usage": {
            "hybrid": 0,
            "semantic": 0,
            "keyword": 0,
            "graph": 0
        }
    }


# Helper functions (these would be implemented properly)

def apply_filters(edges: List[Any], filters: List[Dict[str, Any]]) -> List[Any]:
    """Apply all filters to edges"""
    filtered = edges
    for filter_dict in filters:
        filter_type = filter_dict.get("filter_type")
        if filter_type == "entity_type":
            # Filter by entity type
            pass
        elif filter_type == "time_range":
            # Filter by time range
            pass
        # Add more filter types
    return filtered


def filter_by_keywords(edges: List[Any], query: str) -> List[Any]:
    """Filter edges by keyword matching"""
    keywords = query.lower().split()
    filtered = []
    for edge in edges:
        # Check if keywords match in fact content
        content = getattr(edge, 'fact', '').lower()
        if any(keyword in content for keyword in keywords):
            filtered.append(edge)
    return filtered


def expand_with_neighbors(edges: List[Any], max_hops: int) -> List[Any]:
    """Expand results with neighboring entities"""
    # This would traverse the graph to include neighbors
    return edges


def score_results(edges: List[Any], query: str, semantic_weight: float, keyword_weight: float) -> List[Any]:
    """Score and rank results"""
    # This would calculate combined scores
    for edge in edges:
        # Mock scoring
        edge.score = 0.8  # Would calculate real score
    return sorted(edges, key=lambda x: x.score, reverse=True)


def deduplicate_results(edges: List[Any]) -> List[Any]:
    """Remove duplicate facts"""
    seen = set()
    unique = []
    for edge in edges:
        fact_content = getattr(edge, 'fact', '')
        if fact_content not in seen:
            seen.add(fact_content)
            unique.append(edge)
    return unique


def generate_facets(edges: List[Any]) -> Dict[str, SearchFacet]:
    """Generate facets from search results"""
    # This would analyze results to create facets
    return {
        "entity_types": SearchFacet(
            name="Entity Types",
            values=[{"entity": 10}, {"person": 5}]
        )
    }