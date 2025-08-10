# Neo4j Graphiti Project Reorganization Plan

## Current State Analysis
- Project is not under version control (no .git)
- Files are scattered across multiple directories
- Frontend has TypeScript build issues
- MCP server integration needs verification
- Documentation is fragmented

## New Project Structure

```
neo4j-graphiti/
├── .github/                      # GitHub specific files
│   ├── workflows/                # CI/CD workflows
│   └── ISSUE_TEMPLATE/
├── apps/                         # Application components
│   ├── frontend/                 # React frontend application
│   │   ├── src/
│   │   ├── public/
│   │   ├── package.json
│   │   └── ...
│   ├── server/                   # FastAPI backend server
│   │   ├── app/
│   │   ├── requirements.txt
│   │   └── ...
│   └── cli/                      # CLI tool
│       ├── graphiti_cli/
│       └── pyproject.toml
├── packages/                     # Shared packages
│   ├── graphiti-core/           # Core Graphiti library
│   │   ├── graphiti/
│   │   └── pyproject.toml
│   └── mcp-server/              # MCP server implementation
│       ├── graphiti_mcp_server/
│       └── pyproject.toml
├── docs/                        # Documentation
│   ├── api/                     # API documentation
│   ├── guides/                  # User guides
│   ├── references/              # External references
│   └── architecture/            # Architecture diagrams
├── scripts/                     # Utility scripts
│   ├── setup/
│   ├── deployment/
│   └── maintenance/
├── tests/                       # Test suites
│   ├── integration/
│   ├── e2e/
│   └── unit/
├── infrastructure/              # Infrastructure as code
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
├── archive/                     # Archived old files
├── .env.example
├── docker-compose.yml
├── README.md
├── CONTRIBUTING.md
└── LICENSE
```

## Migration Steps

### Phase 1: Initial Setup
1. Initialize git repository
2. Create folder structure
3. Set up .gitignore

### Phase 2: File Organization
1. Move frontend to apps/frontend
2. Move server to apps/server
3. Move CLI to apps/cli
4. Move core graphiti to packages/graphiti-core
5. Move MCP server to packages/mcp-server

### Phase 3: Archive & Cleanup
1. Archive unused files
2. Remove duplicates
3. Clean up temporary files

### Phase 4: Documentation
1. Create comprehensive README
2. Document API endpoints
3. Add setup guides
4. Reference external resources

### Phase 5: Version Control
1. Initial commit
2. Create GitHub repository
3. Push to main branch
4. Archive old repository as branch

### Phase 6: Integration
1. Fix frontend build issues
2. Verify MCP server connection
3. Test all components
4. Set up CI/CD

## Files to Archive
- Old verification scripts
- Duplicate configurations
- Temporary test files
- Old documentation versions

## External References to Document
- Original Graphiti repository
- Neo4j documentation
- MCP server specifications
- React/TypeScript best practices