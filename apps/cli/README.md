# Graphiti CLI - Interactive Memory Management

🧠 **Interactive CLI for Graphiti Temporal Knowledge Graph Management**

A powerful command-line interface for managing multiple projects and memory types within the Graphiti temporal knowledge graph system.

## Features

- 📁 **Project-based Organization** - Separate memories by project using group IDs
- 🧠 **Multiple Memory Types** - Organize by Requirements, Procedures, Bugs, Features, etc.
- 🔍 **Advanced Search** - Fuzzy matching and semantic search across all memories
- 🌳 **Tree View Browsing** - Visual navigation of memory hierarchies
- 📊 **Analytics Dashboard** - Memory statistics and usage patterns
- 📤 **Multi-format Export** - JSON, Markdown, CSV, PDF export options
- 🎨 **Rich ANSI Interface** - Beautiful terminal UI with colors and formatting

## Installation

```bash
# Install in development mode
cd graphiti-cli
pip install -e .

# Or install from package
pip install graphiti-cli
```

## Quick Start

```bash
# Start the interactive CLI
gmem

# Alternative command
graphiti-memory
```

## Configuration

Set environment variables:

```bash
export NEO4J_URI="bolt://localhost:7687"
export NEO4J_USER="neo4j" 
export NEO4J_PASSWORD="password"
export OPENAI_API_KEY="your-openai-key"
```

Or create a `.env` file:

```env
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password
OPENAI_API_KEY=your-openai-key
```

## Usage

### 1. Create a Project

```
📁 Manage Projects → Create New Project
```

- Enter project name and description
- Select relevant memory types
- System generates unique group ID for isolation

### 2. Add Memories

```
📁 Select Project → Add Memory
```

- Choose memory type (Requirement, Bug, Feature, etc.)
- Enter memory name and content
- Memory is stored with project group ID

### 3. Browse and Search

```
📁 Select Project → Browse Memories
```

- Tree view of all memory types
- Expand categories to see individual memories
- Global search across all projects

### 4. Analytics

```
📁 Select Project → Memory Analytics
```

- Memory count by type
- Usage patterns and statistics
- Visual charts and graphs

## Memory Types

Default memory categories:

- **Requirement** - System requirements and specifications
- **Procedure** - Step-by-step processes and workflows
- **Bug** - Bug reports and fixes
- **Feature** - Feature descriptions and implementations
- **Documentation** - Documentation and guides
- **Architecture** - System architecture decisions
- **Decision** - Important project decisions
- **Learning** - Lessons learned and insights
- **Issue** - Problems and their solutions
- **Solution** - Solution patterns and approaches

## Project Structure

```
graphiti-cli/
├── graphiti_cli/
│   ├── __init__.py
│   ├── main.py           # Main CLI entry point
│   ├── config.py         # Configuration management
│   ├── database.py       # Neo4j/Graphiti integration
│   ├── models.py         # Data models
│   └── utils.py          # Utility functions
├── tests/
├── pyproject.toml
└── README.md
```

## Integration with Graphiti MCP Server

The CLI integrates with the Graphiti MCP server for:

- Creating and managing entities
- Adding observations to memories
- Semantic search capabilities
- Temporal knowledge graph operations

## Commands

- `gmem` - Start interactive CLI
- `graphiti-memory` - Alternative command name
- Use `--verbose` flag for detailed output
- Use `--config` to specify custom config file

## Development

```bash
# Install development dependencies
pip install -e ".[dev]"

# Run tests
pytest

# Format code
black graphiti_cli/
isort graphiti_cli/

# Type checking
mypy graphiti_cli/
```

## Architecture

- **Click** - Command-line interface framework
- **Rich** - Terminal formatting and colors
- **Textual** - Advanced terminal UI components
- **Questionary** - Interactive prompts
- **Pydantic** - Data validation
- **FuzzyWuzzy** - Fuzzy string matching

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

- Documentation: [Graphiti Docs](https://github.com/getzep/graphiti)
- Issues: Create GitHub issues for bugs and feature requests
- Community: Join the Graphiti community discussions