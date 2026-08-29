# Src

## Purpose

Contains the production implementation of Local Privacy Inspector: command handling, domain rules, storage, reports, and local serving as applicable.

## Contents

- `cli.mjs` — Implements Local Privacy Inspector's command-line interface and coordinates validation, persistence, report generation, and local serving.
- `fixtures.mjs` — Provides deterministic synthetic fixtures for Local Privacy Inspector's demonstrations and regression tests.
- `render.mjs` — Generates and serves Local Privacy Inspector's demonstration report through a deployment-friendly HTTP host.
- `report.mjs` — Builds Local Privacy Inspector's self-contained report artifacts and browser-side interactions from validated data.
- `rules.mjs` — Defines Local Privacy Inspector's secret-detection rules, masking behavior, exclusions, and allowlist checks.
- `scanner.mjs` — Traverses project files within configured limits and returns masked Local Privacy Inspector findings without exposing matched values.

## Responsibilities

Production behavior belongs here. Generated reports, user data, and repository documentation should remain outside this folder.

## Important Notes

- This folder is part of **Local Privacy Inspector** and should be kept consistent with the commands and architecture documented in the root README.
- Paths and file roles listed above reflect the current repository implementation.

