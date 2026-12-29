import assert from "node:assert/strict";
import test from "node:test";
import {initial,valid,inspect,point,commit,undo} from "../site/model.mjs";
test("all bounded ratios by independent repeated subtraction and backward evaluation",()=>{
 for(let q=1;q<=64;q++)for(let p=0;p<=q;p++){
  const s={p,q},r=inspect(s),terms=[];
  let a=p,b=q;
  while(b){
   let t=0;while(a>=b){a-=b;t++;}terms.push(t);[a,b]=[b,a];
  }
  assert.deepEqual(r.terms,terms);
  for(let i=0;i<terms.length;i++){
   let n=BigInt(terms[i]),d=1n;
   for(let j=i-1;j>=0;j--)[n,d]=[BigInt(terms[j])*n+d,n];
   const row=r.rows[i];
   assert.equal(BigInt(row.n)*d,n*BigInt(row.d));
   assert.ok(row.d>0);
   const e=BigInt(p)*BigInt(row.d)-BigInt(q)*BigInt(row.n);
   const abs=e<0n?-e:e;
   assert.equal(BigInt(row.error.n)*BigInt(q)*BigInt(row.d),abs*BigInt(row.error.d));
   for(let k=2;k<=row.d;k++)assert.ok(row.n%k!==0||row.d%k!==0);
   const [x,y]=point(row,i);assert.ok(x>=20&&x<=300&&y>=25&&y<=210);
   if(i)assert.equal(Math.abs(row.n*r.rows[i-1].d-row.d*r.rows[i-1].n),1);
  }
  const last=r.rows.at(-1);
  assert.equal(last.n*q,last.d*p);assert.deepEqual(last.error,{n:0,d:1});
  assert.deepEqual(r.target,{n:last.n,d:last.d});
 }
});
test("exact prefixes, zero, one, invalid",()=>{
 const r=inspect(initial);
 assert.deepEqual(r.terms,[0,1,1,1,1,1,2]);
 assert.deepEqual(r.rows.map(v=>[v.n,v.d]),[[0,1],[1,1],[1,2],[2,3],[3,5],[5,8],[13,21]]);
 assert.deepEqual(r.rows[5].error,{n:1,d:168});
 assert.deepEqual(inspect({p:12,q:18}).terms,[0,1,2]);
 assert.deepEqual(inspect({p:0,q:7}).target,{n:0,d:1});
 assert.deepEqual(inspect({p:21,q:21}).target,{n:1,d:1});
 for(const s of [null,{}, {p:1,q:0},{p:2,q:1},{p:-1,q:2},{p:1,q:65},{p:.5,q:2}]){
  assert.equal(valid(s),false);assert.equal(inspect(s),null);
 }
});
test("snapshot transactions",()=>{
 let applied=initial,history=[];
 ({applied,history}=commit(applied,{p:12,q:18},history));assert.equal(history.length,1);
 ({applied,history}=commit(applied,{p:2,q:1},history));assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{p:i%2,q:2},history));
 assert.equal(history.length,32);
});
