import path from "node:path"
import { describe, expect, it } from "vitest"
import { extractFile, scanFiles } from "./file.ts"

const fixturesDir = path.resolve(import.meta.dirname, "fixtures")

function findByName<T extends { name: string }>(items: T[], name: string): T {
  const item = items.find(i => i.name === name)
  if (!item) throw new Error(`Not found: ${name}`)
  return item
}

describe("scanFiles", () => {
  it("should discover files matching default pattern", () => {
    const original = process.cwd()
    process.chdir(fixturesDir)
    try {
      const files = scanFiles("*.ts")
      expect(files.length).toBeGreaterThan(0)
      for (const file of files) {
        expect(file).toMatch(/\.ts$/)
      }
    } finally {
      process.chdir(original)
    }
  })
})

describe("extractFile", () => {
  it("should extract exported functions from a file", () => {
    const file = extractFile(path.join(fixturesDir, "sample.ts"))
    expect(file.path).toContain("sample.ts")
    expect(file.functions).toHaveLength(2)
  })

  it("should extract function names", () => {
    const file = extractFile(path.join(fixturesDir, "sample.ts"))
    const names = file.functions.map(f => f.name)
    expect(names).toEqual(["deploy", "build"])
  })

  it("should not include non-exported functions", () => {
    const file = extractFile(path.join(fixturesDir, "sample.ts"))
    const names = file.functions.map(f => f.name)
    expect(names).not.toContain("_helperFunction")
  })

  it("should extract JSDoc descriptions", () => {
    const file = extractFile(path.join(fixturesDir, "sample.ts"))
    const deploy = findByName(file.functions, "deploy")
    expect(deploy.description).toBe("Deploy to an environment")
  })

  it("should extract parameter metadata", () => {
    const file = extractFile(path.join(fixturesDir, "sample.ts"))
    const deploy = findByName(file.functions, "deploy")

    expect(deploy.parameters).toHaveLength(2)
    expect(deploy.parameters[0]).toMatchObject({
      name: "env",
      type: "string",
      required: true,
      description: "The target environment",
    })
    expect(deploy.parameters[1]).toMatchObject({
      name: "dryRun",
      type: "boolean",
      required: false,
      default: false,
      description: "Run without making changes",
    })
  })

  it("should extract number defaults", () => {
    const file = extractFile(path.join(fixturesDir, "sample.ts"))
    const build = findByName(file.functions, "build")
    const concurrency = findByName(build.parameters, "concurrency")
    expect(concurrency.type).toBe("number")
    expect(concurrency.default).toBe(4)
    expect(concurrency.required).toBe(false)
  })

  it("should extract array parameter types", () => {
    const file = extractFile(path.join(fixturesDir, "arrays.ts"))
    const run = findByName(file.functions, "run")

    expect(run.parameters[0]).toMatchObject({
      name: "tags",
      type: "string[]",
      required: true,
    })
    expect(run.parameters[1]).toMatchObject({
      name: "ports",
      type: "number[]",
      required: true,
    })
  })

  it("should extract object parameter types", () => {
    const file = extractFile(path.join(fixturesDir, "object-param.ts"))
    const configure = findByName(file.functions, "configure")
    expect(configure.parameters[0]).toMatchObject({
      name: "config",
      type: "object",
      required: true,
    })
  })
})
