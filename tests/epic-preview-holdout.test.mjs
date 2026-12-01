import test from "node:test";
import assert from "node:assert/strict";
import {compare} from "../scripts/epic-preview-holdout.mjs";
const row=(hour,value)=>({identifier:String(hour),date:`2024-01-01 ${String(hour).padStart(2,"0")}:00:00`,diskRgbPreview:[value,value,value]});
test("interpolation respects irregular time spacing",()=>{
  const result=compare({observations:[row(0,0),row(1,.25),row(4,1)]});
  assert.equal(result.n_holdouts,1);
  assert.deepEqual(result.rmse_by_channel.linear,[0,0,0]);
  assert.deepEqual(result.rmse_by_channel.previous,[.25,.25,.25]);
});
test("reject duplicate timestamps and invalid preview intensities",()=>{
  assert.throws(()=>compare({observations:[row(0,0),row(0,.25),row(4,1)]}));
  assert.throws(()=>compare({observations:[row(0,0),row(1,2),row(4,1)]}));
  assert.throws(()=>compare({observations:[row(0,0),row(4,1)]}));
});
