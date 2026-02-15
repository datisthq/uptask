import { Command } from "commander"
import { helpConfiguration } from "../helpers/program.ts"
import type { File } from "../models/file.ts"
import type { Function } from "../models/function.ts"

/**
 * Match a command name from argv and parse its flags into typed values.
 */
export function parseFunction(
  funcs: Function[],
  argv: string[],
): { func: Function; args: Record<string, unknown> } {
  const commandName = argv[0]
  const func = funcs.find(f => f.name === commandName)
  if (!func) throw new Error(`Unknown command: ${commandName}`)

  const args: Record<string, unknown> = {}
  let i = 1
  while (i < argv.length) {
    const arg = argv[i]
    if (!arg) break
    if (!arg.startsWith("--")) {
      i++
      continue
    }

    const flagName = kebabToCamel(arg.slice(2))
    const param = func.parameters.find(p => p.name === flagName)
    if (!param) {
      i++
      continue
    }

    if (param.type === "boolean") {
      args[flagName] = true
      i++
      continue
    }

    const value = argv[i + 1]
    if (value === undefined) {
      i++
      continue
    }

    if (param.type === "string[]" || param.type === "number[]") {
      const existing = (args[flagName] as unknown[] | undefined) ?? []
      existing.push(param.type === "number[]" ? Number(value) : value)
      args[flagName] = existing
      i += 2
      continue
    }

    if (param.type === "number") {
      args[flagName] = Number(value)
    } else if (param.type === "object") {
      args[flagName] = JSON.parse(value)
    } else {
      args[flagName] = value
    }
    i += 2
  }

  for (const param of func.parameters) {
    if (args[param.name] === undefined && param.default !== undefined) {
      args[param.name] = param.default
    }
  }

  return { func, args }
}

/** Create a Commander command from a Function, wiring options to dynamic import and execution. */
export function createCommand(file: File, func: Function): Command {
  const cmd = new Command(func.name).configureHelp(helpConfiguration)
  if (func.description) cmd.description(func.description)

  for (const param of func.parameters) {
    const flag = camelToKebab(param.name)
    const description = param.description || ""

    if (param.type === "boolean") {
      cmd.option(`--${flag}`, description, param.default as boolean | undefined)
    } else if (param.type === "string[]" || param.type === "number[]") {
      const collect = (value: string, prev: unknown[]) => {
        prev.push(param.type === "number[]" ? Number(value) : value)
        return prev
      }
      const defaultVal = (param.default ?? []) as unknown[]
      if (param.required) {
        cmd.requiredOption(`--${flag} <value>`, description, collect, [])
      } else {
        cmd.option(`--${flag} <value>`, description, collect, defaultVal)
      }
    } else if (param.type === "number") {
      const parse = (v: string) => Number(v)
      if (param.required) {
        cmd.requiredOption(`--${flag} <value>`, description, parse)
      } else {
        cmd.option(`--${flag} <value>`, description, parse, param.default)
      }
    } else if (param.type === "object") {
      const parse = (v: string) => JSON.parse(v) as unknown
      if (param.required) {
        cmd.requiredOption(`--${flag} <value>`, description, parse)
      } else {
        cmd.option(`--${flag} <value>`, description, parse, param.default)
      }
    } else {
      if (param.required) {
        cmd.requiredOption(`--${flag} <value>`, description)
      } else {
        cmd.option(
          `--${flag} <value>`,
          description,
          param.default as string | undefined,
        )
      }
    }
  }

  cmd.action(async (options: Record<string, unknown>) => {
    const mod = (await import(file.path)) as Record<
      string,
      (...args: unknown[]) => unknown
    >
    const fn = mod[func.name]
    if (!fn) throw new Error(`Function ${func.name} not found in ${file.path}`)
    await fn(options)
  })

  return cmd
}

function kebabToCamel(str: string): string {
  return str.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
}

function camelToKebab(str: string): string {
  return str.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`)
}
