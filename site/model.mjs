export const initial={p:13,q:21};
export const presets=[initial,{p:12,q:18},{p:0,q:7},{p:21,q:21},{p:7,q:16},{p:1,q:64}];
export const valid=s=>!!s&&Number.isInteger(s.p)&&Number.isInteger(s.q)&&
 s.q>=1&&s.q<=64&&s.p>=0&&s.p<=s.q;
const gcd=(a,b)=>b?gcd(b,a%b):a;
const reduced=(n,d)=>{const g=gcd(n,d);return {n:n/g,d:d/g};};
export const format=r=>r.n+"/"+r.d;
export function inspect(s){
 if(!valid(s))return null;
 let a=s.p,b=s.q,p0=0,p1=1,q0=1,q1=0;
 const terms=[],rows=[];
 while(b){
  const t=Math.floor(a/b),r=a%b;
  const n=t*p1+p0,d=t*q1+q0;
  const error=reduced(Math.abs(s.p*d-s.q*n),s.q*d);
  terms.push(t);rows.push({t,n,d,error});
  [p0,p1]=[p1,n];[q0,q1]=[q1,d];[a,b]=[b,r];
 }
 return {terms,rows,target:reduced(s.p,s.q)};
}
export const point=(row,i)=>[20+280*row.n/row.d,25+i*23];
export const equal=(a,b)=>valid(a)&&valid(b)&&a.p===b.p&&a.q===b.q;
export function commit(applied,draft,history){
 if(!valid(draft)||equal(applied,draft))return {applied,history};
 return {applied:{...draft},history:[...history,{...applied}].slice(-32)};
}
export function undo(applied,history){
 if(!history.length)return {applied,history};
 return {applied:{...history.at(-1)},history:history.slice(0,-1)};
}
