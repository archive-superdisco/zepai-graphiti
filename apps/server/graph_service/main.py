from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.responses import JSONResponse

from graph_service.config import get_settings
from graph_service.routers import (
    advanced_search,
    bulk,
    communities,
    core_methods,
    entity_types,
    ingest,
    maintenance,
    retrieve,
    temporal,
)
from graph_service.zep_graphiti import initialize_graphiti


@asynccontextmanager
async def lifespan(_: FastAPI):
    settings = get_settings()
    await initialize_graphiti(settings)
    # Start the async worker
    from graph_service.routers.ingest import async_worker
    await async_worker.start()
    yield
    # Shutdown
    await async_worker.stop()
    # No need to close Graphiti here, as it's handled per-request


app = FastAPI(
    title="Graphiti API",
    description="Temporal Knowledge Graph API with advanced features",
    version="0.18.2",
    lifespan=lifespan
)

# Core routers
app.include_router(retrieve.router, tags=["Retrieval"])
app.include_router(ingest.router, tags=["Ingestion"])

# New feature routers
app.include_router(communities.router, prefix="/communities", tags=["Communities"])
app.include_router(bulk.router, prefix="/bulk", tags=["Bulk Operations"])
app.include_router(maintenance.router, prefix="/maintenance", tags=["Maintenance"])
app.include_router(entity_types.router, prefix="/entity-types", tags=["Entity Types"])
app.include_router(temporal.router, prefix="/temporal", tags=["Temporal Queries"])
app.include_router(advanced_search.router, prefix="/search/advanced", tags=["Advanced Search"])
app.include_router(core_methods.router, prefix="/core", tags=["Core Methods"])


@app.get('/healthcheck')
async def healthcheck():
    return JSONResponse(content={'status': 'healthy'}, status_code=200)
