# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Repository overview

This repository (`claude-install-project`) is currently a bare scaffold. Per `README.md`, it exists as a starting point for working with the external PowerShell install command:

```powershell
irm https://claude.ai/install.ps1 | iex
```

No application source code, build configuration, or test suites have been committed yet.

## Development commands

At present there are no project-specific build, lint, or test commands defined in this repository (no `package.json`, `pyproject.toml`, `Makefile`, or similar configuration files are present).

Once code and tooling are added, prefer to:
- Discover commands from project configuration files in the repo (for example, `package.json` scripts, `pyproject.toml` tool sections, `Makefile` targets, or language-specific build tools).
- Follow any explicit instructions added to `README.md` or other documentation files in this repository.

## Architecture and structure

Currently, the only tracked file is `README.md`; there is no established code architecture yet.

After application code is added, future Warp agents should:
- Inspect the repository tree (source directories, configuration files, test directories) to infer the high-level architecture before making large changes.
- Use the primary entrypoints and configuration files they find (for example, main application modules, build scripts, or test runners) as the starting points for understanding and editing the codebase.
