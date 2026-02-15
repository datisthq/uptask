import path from "node:path"
import { describe, expect, it } from "vitest"
import { findPaths } from "./path.ts"

const fixturesDir = path.resolve(import.meta.dirname, "fixtures")

describe("findPaths", () => {
  it("should discover files matching default pattern", () => {
    const original = process.cwd()
    process.chdir(fixturesDir)
    try {
      const files = findPaths("*.ts")
      expect(files.length).toBeGreaterThan(0)
      for (const file of files) {
        expect(file).toMatch(/\.ts$/)
      }
    } finally {
      process.chdir(original)
    }
  })
})
