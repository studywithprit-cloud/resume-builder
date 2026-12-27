const test = require("node:test");
const assert = require("node:assert/strict");
const {once} = require("node:events");
test("local unconfigured API avoids provider access and caching",async t=>{
  const app=require("./server");
  delete process.env.GROQ_API_KEY;
  const server=app.listen(0,"127.0.0.1");
  t.after(()=>server.close());
  await once(server,"listening");
  const response=await fetch("http://127.0.0.1:"+server.address().port+"/generate",{method:"POST"});
  assert.equal(response.status,503);
  assert.equal(response.headers.get("cache-control"),"no-store");
});
