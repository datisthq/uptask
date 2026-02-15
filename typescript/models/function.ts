import { z } from "zod/v4"
import { Parameter } from "./parameter.ts"

export const Function = z.object({
  name: z.string(),
  description: z.string(),
  parameters: z.array(Parameter),
})
export type Function = z.infer<typeof Function>
