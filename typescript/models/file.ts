import { z } from "zod/v4"
import { Function } from "./function.ts"

export const File = z.object({
  path: z.string(),
  functions: z.array(Function),
})
export type File = z.infer<typeof File>
