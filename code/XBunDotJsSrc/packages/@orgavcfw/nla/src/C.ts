




import assert from "node:assert"
import { inspect } from "node:util"
import { identity } from "lodash-es"


import type { spawnSync, IOType, SpawnSyncReturns, SpawnSyncOptionsWithStringEncoding, SpawnSyncOptionsWithBufferEncoding } from "node:child_process"








interface SpawnSyncResultMap extends Readonly<(
  & { [k in `stdout=${Exclude<IOType,"overlapped">}&encoding=${BufferEncoding}`]: (
    [k] extends [`stdout=pipe&encoding=${SpawnSyncOptionsWithStringEncoding["encoding"]}`] ? SpawnSyncReturns<string> :
    [k] extends [`stdout=pipe&encoding=${SpawnSyncOptionsWithBufferEncoding["encoding"]}`] ? SpawnSyncReturns<Buffer> :
    unknown
  ) }
)>
{}

type SpawnSyncIoConfig = (
  | (keyof SpawnSyncResultMap)
)

identity((x: SpawnSyncResultMap ) => (x["stdout=pipe&encoding=utf-8"], { ...x }))







export {
  type SpawnSyncResultMap ,
  type SpawnSyncIoConfig ,
}


