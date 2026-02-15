import { Command } from "commander"
import { extractFile, scanFiles } from "./actions/file.ts"
import { createCommand } from "./actions/function.ts"

export function createProgram(pattern?: string): Command {
  const program = new Command()
    .name("uptask")
    .description("Turn TypeScript functions into CLI commands")
    .version("0.0.0-dev")

  const paths = scanFiles(pattern)
  for (const path of paths) {
    const file = extractFile(path)
    for (const func of file.functions) {
      program.addCommand(createCommand(file, func))
    }
  }

  return program
}
