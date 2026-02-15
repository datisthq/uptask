import { z } from "zod/v4"

export const ParameterType = z.enum([
  "string",
  "number",
  "boolean",
  "string[]",
  "number[]",
  "object",
])
export type ParameterType = z.infer<typeof ParameterType>

export const Parameter = z.object({
  name: z.string(),
  type: ParameterType,
  required: z.boolean(),
  default: z.unknown().optional(),
  description: z.string(),
})
export type Parameter = z.infer<typeof Parameter>
