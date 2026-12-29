const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/convergent-fraction-register/";
const known=new Set(fs.readdirSync(root,{recursive:true})
  .filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});

async function run(browser,url,width,motion){
  const c=await browser.newContext({viewport:{width,height:900},
    hasTouch:width<=390,reducedMotion:motion});
  const p=await c.newPage(),errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  assert.equal((await p.goto(url)).status(),200);
  const read=id=>p.locator("#"+id).textContent();
  const value=id=>p.locator("#"+id).inputValue();
  const click=async id=>{
    if(width<=390)await p.locator("#"+id).tap();
    else await p.locator("#"+id).click();
  };
  await p.waitForFunction(()=>document.querySelector("#graph .probe"));
  const probe=id=>p.locator("#"+id+" .probe").evaluate(el=>
   ["data-index","x","y"].map(k=>Number(el.getAttribute(k))));
  assert.equal(await read("applied-receipt"),"target 13/21 · [0, 1, 1, 1, 1, 1, 2]");
  assert.equal(await read("selected"),"prefix 13/21 · error 0/1");
  const original=await probe("graph");
  assert.equal(original[0],6);assert.ok(Math.abs(original[1]-(15+280*13/21))<1e-9);
  assert.equal(original[2],158);
  await p.locator("#step").focus();await p.keyboard.press("Home");
  assert.deepEqual(await probe("graph"),[0,15,20]);
  assert.equal(await read("selected"),"prefix 0/1 · error 13/21");
  await p.keyboard.press("ArrowRight");assert.deepEqual(await probe("graph"),[1,295,43]);
  await p.keyboard.press("End");assert.deepEqual(await probe("graph"),original);
  assert.deepEqual(await p.locator("#rows tr").last().locator("td").allTextContents(),
   ["6","2","13/21","0/1"]);
  await click("preset-1");
  assert.equal(await read("draft-receipt"),"target 2/3 · [0, 1, 2]");
  assert.deepEqual(await probe("graph"),original);
  await click("apply");assert.equal(await read("history"),"1");
  assert.equal(await read("selected"),"prefix 2/3 · error 0/1");
  await click("undo");assert.deepEqual(await probe("graph"),original);
  await click("preset-2");await click("apply");assert.deepEqual(await probe("graph"),[0,15,20]);
  await click("preset-3");await click("apply");assert.deepEqual(await probe("graph"),[0,295,20]);
  await p.locator("#p").fill("22");assert.equal(await read("draft-receipt"),"Invalid draft");
  assert.ok(await p.locator("#apply").isDisabled());
  await click("preset-4");await click("apply");
  assert.equal(await read("applied-receipt"),"target 7/16 · [0, 2, 3, 2]");
  await click("preset-5");await click("apply");
  assert.equal(await read("applied-receipt"),"target 1/64 · [0, 64]");
  await click("reset");assert.equal(await read("history"),"0");assert.deepEqual(await probe("graph"),original);
  const layout=await p.evaluate(()=>({viewport:innerWidth,width:document.documentElement.scrollWidth,
    table:document.querySelector(".tablewrap").clientWidth,
    tableScroll:document.querySelector(".tablewrap").scrollWidth}));
  assert.ok(layout.width<=layout.viewport,JSON.stringify({width,motion,layout}));
  if(width===320)assert.ok(layout.tableScroll>layout.table);
  assert.equal((await p.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await c.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1280,768,390,320]){
      for(const motion of ["reduce","no-preference"]){
        await run(browser,"http://127.0.0.1:"+server.address().port+prefix,width,motion);
      }
    }
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
