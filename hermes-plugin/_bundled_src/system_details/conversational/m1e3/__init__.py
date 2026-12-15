"""Isolated M1-E3 contextual investigation package (`sd_investigate`).

Not wired into live Hermes plugin registration during M1-E3.
"""

from system_details.conversational.m1e3.adapter import (
    build_m1e3_mcp_tool_definition,
    register_m1e3_hermes_tool,
)
from system_details.conversational.m1e3.schemas import (
    ALLOWED_TARGETS,
    INVESTIGATE_TOOL_SCHEMA,
    TOOL_INVESTIGATE,
    validate_investigate_args,
)
from system_details.conversational.m1e3.service import InvestigationService

__all__ = [
    "ALLOWED_TARGETS",
    "INVESTIGATE_TOOL_SCHEMA",
    "InvestigationService",
    "TOOL_INVESTIGATE",
    "build_m1e3_mcp_tool_definition",
    "register_m1e3_hermes_tool",
    "validate_investigate_args",
]
