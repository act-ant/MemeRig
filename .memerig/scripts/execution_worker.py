#!/usr/bin/env python3
"""Detached supervisor started by task.py execution run --background."""

from __future__ import annotations

from pathlib import Path
import sys
from uuid import UUID

from common.task_execution import execute
from common.task_protocol import TaskProtocolError


def main() -> int:
    try:
        owner, run_id, agent_id, selector, *command = sys.argv[1:]
        if not agent_id or not command:
            raise ValueError("Background execution requires an agent and a command")
        return execute(Path(owner), selector, command, agent_id, str(UUID(run_id)))
    except (OSError, ValueError, TaskProtocolError) as exc:
        print(exc, file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
