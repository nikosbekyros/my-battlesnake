# Changelog

All notable changes to the BattleSnake Gang project
will be documented in this file.

## [Unreleased]

## [1.0.0] - 2026-12-15

### Added

- Initial Battlesnake JavaScript project.
- Customized snake appearance, including color, head and tail.
- Wall collision avoidance.
- Self-collision avoidance.
- Opponent body collision avoidance.
- Pull request template.
- CHANGELOG file.
- Manhattan distance calculation for food selection.
- Closest food targeting using safe movement directions.
- Head-to-head collision risk detection.
- Length-based avoidance of dangerous opponent movements.
- EditorConfig configuration for consistent formatting across development environments.
- Prettier configuration for automatic code formatting.
- Default Prettier formatting options.
- npm scripts for formatting and checking the codebase.
- ESLint configuration for JavaScript code quality.
- ESLint integration with Prettier.
- SonarJS, Unicorn and ESLint Comments plugins.
- npm scripts for linting and automatically fixing code.
- Prepared the first stable major release of BattleSnake Gang.

### Changed

- Improved snake movement by excluding unsafe directions.
- Updated project dependencies.
- Refactored the movement algorithm into reusable helper functions.
- Reduced cognitive complexity and eliminated duplicated collision avoidance logic.

### Fixed

- Prevented avoidable collisions with board boundaries.
- Prevented avoidable collisions with snake bodies.
- Resolved SonarJS dependency compatibility issues.
- Removed unused function parameters.
- Resolved remaining ESLint errors and warnings.
- Updated eslint-plugin-sonarjs to version 4.2.3 to resolve dependency security vulnerabilities.
