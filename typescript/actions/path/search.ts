import { fdir } from "fdir"
import picomatch from "picomatch"
import type { Path } from "../../models/path.ts"

/**
 * Scan the filesystem for files matching a glob pattern.
 */
export function searchPaths(pattern = "@*.ts"): Path[] {
  const matcher = picomatch(pattern)
  const paths = new fdir()
    .withFullPaths()
    .filter(path => matcher(path.split("/").pop() ?? ""))
    .crawl(".")
    .sync()
  return paths.sort()
}
