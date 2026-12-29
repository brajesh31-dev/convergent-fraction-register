import {initial,presets,inspect,point,format,equal,commit,undo} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},draft={...initial},history=[],step=inspect(initial).rows.length-1;
const text=(id,s)=>{$(id).textContent=s};
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 return el;
}
function draw(id,r,index){
 const svg=$(id);svg.replaceChildren();
 if(!r)return;
 const target=20+280*r.target.n/r.target.d;
 svg.append(node("line",{x1:target,x2:target,y1:10,y2:210,class:"target"}));
 r.rows.forEach((row,i)=>{
  const [x,y]=point(row,i);
  svg.append(node("line",{x1:20,x2:300,y1:y,y2:y,class:"axis"}));
  if(i===index)svg.append(node("rect",{x:x-5,y:y-5,width:10,height:10,
   class:"probe","data-index":i}));
  else svg.append(node("circle",{cx:x,cy:y,r:4,class:"sample","data-index":i}));
 });
}
const receipt=r=>"target "+format(r.target)+" · ["+r.terms.join(", ")+"]";
function table(r){
 $("rows").replaceChildren();
 r.rows.forEach((v,i)=>{
  const tr=document.createElement("tr");if(i===step)tr.className="chosen-row";
  for(const value of [i,v.t,v.n+"/"+v.d,format(v.error)]){
   const td=document.createElement("td");td.textContent=value;tr.append(td);
  }
  $("rows").append(tr);
 });
}
function sync(){for(const k of ["p","q"])$(k).value=String(draft[k]);}
function refresh(message){
 const a=inspect(applied),d=inspect(draft);step=Math.min(step,a.rows.length-1);
 draw("graph",a,step);draw("draft-graph",d,d?d.rows.length-1:-1);table(a);
 text("applied-receipt",receipt(a));$("step").max=String(a.rows.length-1);
 $("step").value=String(step);text("step-label",step+" / "+(a.rows.length-1));
 const row=a.rows[step];text("selected","prefix "+row.n+"/"+row.d+" · error "+format(row.error));
 if(d){
  text("draft-receipt",receipt(d));$("apply").disabled=equal(applied,draft);text("status",message);
 }else{
  text("draft-receipt","Invalid draft");$("apply").disabled=true;
  text("status","Use integer ratio 0 ≤ p ≤ q ≤ 64 with positive denominator");
 }
 $("undo").disabled=!history.length;text("history",history.length);
}
for(const k of ["p","q"]){
 const el=$(k);el.addEventListener("input",()=>{
  draft[k]=el.value===""?NaN:Number(el.value);refresh("Ratio changed");
 });
}
$("step").addEventListener("input",()=>{step=Number($("step").value);refresh("Prefix selected");});
const labels=["13 / 21","12 / 18","Zero","One","7 / 16","1 / 64"];
presets.forEach((s,i)=>{
 const b=document.createElement("button");b.id="preset-"+i;b.textContent=labels[i];
 b.addEventListener("click",()=>{draft={...s};sync();refresh("Preset drafted");});
 $("presets").append(b);
});
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));step=inspect(applied).rows.length-1;
 refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft={...applied};sync();
 step=inspect(applied).rows.length-1;refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied={...initial};draft={...initial};history=[];sync();
 step=inspect(applied).rows.length-1;refresh("Reset");
});
sync();refresh("Ready");
