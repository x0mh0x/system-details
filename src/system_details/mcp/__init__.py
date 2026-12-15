"""Canonical strictly read-only 7-tool MCP server (`sd-mcp`)."""

from system_details.mcp.server import (
    CANONICAL_MCP_TOOL_NAMES,
    SystemDetailsMcpServer,
    create_mcp_server,
)

__all__ = [
    "CANONICAL_MCP_TOOL_NAMES",
    "SystemDetailsMcpServer",
    "create_mcp_server",
]
