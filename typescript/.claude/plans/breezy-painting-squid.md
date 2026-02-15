# Add gitignore support to searchPaths

## Context

`searchPaths` currently scans all files matching a glob pattern with no awareness of `.gitignore`. It should respect every `.gitignore` found (root and nested), matching git's behavior.

## Approach

Use the `ignore` npm package (0 deps, follows gitignore spec 2.22.1) to filter paths during fdir crawl.

### Files to modify

- **`actions/path/search.ts`** — integrate `ignore` package into `searchPaths`
- **`actions/path/search.spec.ts`** — add tests for gitignore filtering (root + nested)
- **`DESIGN.md`** — update searchPaths description

### Steps

#### 1. Install `ignore` package

`pnpm --dir typescript add ignore`

#### 2. Update `actions/path/search.ts`

- Read `.gitignore` files found during crawl
- Walk up from cwd to find root `.gitignore`, then collect nested ones
- Use `ignore` to build filter that checks each path against applicable gitignore rules
- Use fdir's `exclude()` to skip ignored directories early (performance)
- Use fdir's `filter()` to skip ignored files

Implementation sketch:
```
1. Collect all .gitignore files from cwd upward + nested
2. For each .gitignore, create an ignore instance scoped to its directory
3. In fdir.exclude(), check if directory is ignored by any ancestor .gitignore
4. In fdir.filter(), check if file is ignored by any ancestor .gitignore
```

#### 3. Add specs to `actions/path/search.spec.ts`

- Create a temp directory with a `.gitignore` that ignores specific patterns
- Verify ignored files are excluded from results
- Test nested `.gitignore` (subdirectory with its own `.gitignore`)

#### 4. Update `DESIGN.md`

Update `searchPaths` description to mention gitignore support.

### Verify

```
pnpm type
pnpm lint
pnpm spec
```
