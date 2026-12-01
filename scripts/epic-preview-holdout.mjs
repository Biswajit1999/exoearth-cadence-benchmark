// Leave-one-interior-frame-out baseline comparison for EPIC previews.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export function compare(payload) {
  const rows=payload.observations;
  if (!Array.isArray(rows)||rows.length<3) throw new Error("At least three observations required");
  const t=rows.map(r=>Date.parse(r.date.replace(" ","T")+"Z")/3600000);
  const rgb=rows.map(r=>r.diskRgbPreview);
  if(t.some((v,i)=>!Number.isFinite(v)||(i>0&&v<=t[i-1]))) throw new Error("Strictly increasing UTC timestamps required");
  if(rgb.some(x=>!Array.isArray(x)||x.length!==3||x.some(v=>!Number.isFinite(v)||v<0||v>1))) throw new Error("Invalid RGB preview");
  const cases=[];
  for(let i=1;i<rows.length-1;i++){
    const f=(t[i]-t[i-1])/(t[i+1]-t[i-1]);
    const prediction=rgb[i-1].map((v,c)=>v+(rgb[i+1][c]-v)*f);
    const previous=rgb[i-1];
    const mean=rgb[i].map((_,c)=>rgb.reduce((s,r,j)=>s+(j===i?0:r[c]),0)/(rows.length-1));
    const errors=Object.fromEntries(Object.entries({linear:prediction,previous,training_mean:mean}).map(([k,p])=>[k,p.map((v,c)=>v-rgb[i][c])]));
    cases.push({identifier:rows[i].identifier,utc:rows[i].date,gap_hours:t[i+1]-t[i-1],errors});
  }
  const metrics=Object.fromEntries(["linear","previous","training_mean"].map(k=>[k,[0,1,2].map(c=>Math.sqrt(cases.reduce((s,r)=>s+r.errors[k][c]**2,0)/cases.length))]));
  return {n_observations:rows.length,n_holdouts:cases.length,channel_order:["R","G","B"],rmse_by_channel:metrics,cases};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const payload=JSON.parse(readFileSync(new URL("../public/data/epic-2024-01-01.json",import.meta.url),"utf8"));
  console.log(JSON.stringify(compare(payload),null,2));
}
