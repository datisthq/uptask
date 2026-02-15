import path from "node:path"
import { describe, expect, it } from "vitest"
import { searchPaths } from "./search.ts"

const fixturesDir = path.resolve(import.meta.dirname, "../file/fixtures")

describe("searchPaths", () => {
  it("should discover files matching default pattern", () => {
    const original = process.cwd()
    process.chdir(fixturesDir)
    try {
      const files = searchPaths("*.ts")
      expect(files.length).toBeGreaterThan(0)
      for (const file of files) {
        expect(file).toMatch(/\.ts$/)
      }
    } finally {
      process.chdir(original)
    }
  })
})
