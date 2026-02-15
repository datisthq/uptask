import { z } from "zod"

/**
 * Absolute path to a discovered TypeScript source file.
 */
export const Path = z.string()
export type Path = z.infer<typeof Path>
