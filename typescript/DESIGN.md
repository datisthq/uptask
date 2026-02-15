# Uptask Design

## Actions

### searchPaths

Scans the filesystem from the current working directory for files matching a glob pattern. Returns sorted absolute paths.

Respects `.gitignore` rules at every level — root and nested — matching git's ignore behavior. Uses the `ignore` package to parse gitignore patterns and `fdir` to crawl the filesystem, skipping ignored directories early via `exclude()` for performance.

### parseFile

Parses a TypeScript source file using ts-morph and extracts its exported functions with parameter metadata.

### parseFunction

Extracts a function's name, parameters, and types from a ts-morph FunctionDeclaration.

### createCommand

Builds a Commander command from a parsed file and function, mapping parameters to CLI options.
