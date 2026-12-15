"""Zero-divergence compatibility alias for the promoted canonical 7-tool MCP server.

In M1-E5.2, the verified 7-tool MCP composition was promoted into
`system_details.mcp.server.SystemDetailsMcpServer`. This module re-exports
the exact canonical class and factory so M1-E5.1 callers and canonical callers share
one single implementation with zero behavioral divergence.
"""

from __future__ import annotations

from system_details.mcp.cli import main
from system_details.mcp.server import (
    CANONICAL_MCP_TOOL_NAMES as M1E5_MCP_TOOL_NAMES,
)
from system_details.mcp.server import (
    SystemDetailsMcpServer as InvestigationMcpServer,
)
from system_details.mcp.server import (
    create_mcp_server as create_m1e5_mcp_server,
)

__all__ = [
    "InvestigationMcpServer",
    "M1E5_MCP_TOOL_NAMES",
    "create_m1e5_mcp_server",
    "main",
]

if __name__ == "__main__":
    raise SystemExit(main())
