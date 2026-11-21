# Frontend Guidelines — CondoSmart

## Technology Stack

- Expo, React Native, React Native Web, TypeScript and Expo Router.
- Follow the framework and dependency versions declared in `package.json`.
- Consult the official Expo documentation matching the installed version when working with framework-specific APIs, configuration, or behavior.
- Preserve compatibility with Android and Web.
- Follow the root `AGENTS.md` instructions in addition to these frontend-specific rules.

## Existing Architecture

- Respect the current directory structure and separation of responsibilities.
- Follow existing Expo Router navigation patterns.
- Keep API communication in the established service layer.
- Preserve existing authentication, authorization, and navigation flows.
- Maintain existing role-specific screen patterns.
- Follow established component composition and state management conventions.
- Do not introduce new architectural patterns without a demonstrated need and explicit approval.

## Mandatory Code Investigation

Before modifying frontend code:

1. Inspect the relevant screen, component, service, or hook.
2. Search for similar implementations throughout the frontend.
3. Identify existing components, hooks, services, styles, types, and utilities that can be reused.
4. Check how similar functionality handles loading, errors, navigation, and user interactions.
5. Identify the minimum set of files required for the change.

Do not assume that functionality is missing without investigating the existing code.

For non-trivial tasks, briefly report the reusable implementations found before editing.

## Reuse Before Creation

- Prefer reusing existing components, hooks, services, utilities, and types.
- Extend existing implementations when appropriate instead of creating parallel alternatives.
- Do not duplicate API request logic, authentication handling, validation logic, or reusable UI behavior.
- Do not create new components merely to wrap trivial or one-time functionality.
- Do not extract new hooks or utilities unless there is a concrete reason supported by existing usage or complexity.
- Do not introduce new dependencies when existing dependencies already provide the required functionality.
- Reuse established styling and UI patterns rather than creating competing visual conventions.
- Create new files only when the responsibility is genuinely new or existing modules cannot reasonably accommodate it.

## Components and Screens

- Follow existing component structures and naming conventions.
- Use existing shared components before creating new ones.
- Preserve visual consistency across screens.
- Maintain responsive layouts and platform compatibility.
- Do not redesign or restructure screens unless explicitly requested.
- Avoid introducing unnecessary component nesting or state.
- Follow existing patterns for forms, modals, lists, loading indicators, and error messages.
- Preserve accessibility and interaction behavior.

## Services and API Integration

- Reuse existing API clients, services, and request helpers.
- Do not create duplicate HTTP clients or authentication mechanisms.
- Preserve existing API contracts and response handling.
- Follow established patterns for authentication headers, token storage, errors, and loading states.
- Do not move API calls into UI components when an established service layer exists.
- Do not change backend contracts as part of frontend tasks unless explicitly requested.

## TypeScript

- Preserve strict TypeScript compatibility.
- Prefer existing interfaces, types, and shared definitions.
- Avoid `any` unless necessary and justified.
- Do not duplicate types that already exist.
- Follow existing typing conventions for props, API responses, and application state.
- Avoid unnecessary type assertions or suppressing TypeScript errors.

## Formatting and Minimal Changes

- Preserve the existing indentation and formatting style of each file.
- Follow neighboring code when no formatter configuration exists.
- Do not introduce new formatting conventions.
- Do not reformat entire files for small changes.
- Avoid unnecessary whitespace changes.
- Preserve the existing import organization unless modification is necessary.
- Do not rename or reorganize unrelated components, functions, or variables.
- Do not refactor unrelated code.
- Do not modify files outside the task scope.
- Review the Git diff for unintended formatting or structural changes.

## Implementation and Validation

Before implementation:
- Identify existing patterns to reuse.
- Determine the smallest coherent change.
- Justify any necessary new abstractions.

During implementation:
- Preserve existing behavior unless the task explicitly requires changing it.
- Follow the established architecture and naming conventions.
- Avoid unnecessary complexity.

After implementation:
- Check for duplicated functionality.
- Verify compatibility with the affected platforms.
- Run relevant available TypeScript and lint checks.
- Review the Git diff.
- Summarize changed files, reused implementations, and validation results.

## Core Principle

The existing CondoSmart frontend is the primary architectural reference.

**Understand first. Reuse existing code. Extend when appropriate. Create only when necessary.**