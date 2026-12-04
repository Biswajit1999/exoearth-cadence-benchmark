// Exhaustive fixed-count EPIC cadence stress test, 2026-12-04.
// AI-assisted; scientific review required. Run node scripts/epic_schedule_ensemble.mjs.
// Retained NASA display RGB, manifest Git blob 52ce80eab1bbfae0ad6096908f03c4d619086537, base b2e4ff308adf9fc4798613ccc5107980de67f874.
// Literature search 2026-12-04: DSCOVR EPIC disk integrated Earth cadence cloud
// mapping; EPIC radiometric calibration. https://doi.org/10.1175/BAMS-D-17-0223.1
// documents instrument calibration; https://academic.oup.com/mnras/article/511/1/440/6501216
// uses EPIC apparent albedo and discusses cloud mapping limitations.
// NASA image metadata https://epic.gsfc.nasa.gov/about/api; image processing
// https://epic.gsfc.nasa.gov/about. This audit does not use calibrated radiance.
// Before computation fix counts 4,5,7, endpoints retained; enumerate every interior
// combination, time-linear interpolate held-out RGB, report exact finite-schedule
// error quantiles and evenly-spaced schedule percentile. No optimization on
// held-out values for the even baseline. Min/max are hindsight, not forecasts.
// Folds overlap; no independent error bars, physical rotation or HWO claims.
import {readFileSync} from 'node:fs';
function combinations(n,k,start=0,prefix=[]){if(k===0)return [prefix];const out=[];for(let i=start;i<=n-k;i++)out.push(...combinations(n,k-1,i+1,[...prefix,i]));return out}
function evaluate(t,rgb,idx){const keep=new Set(idx),errors=[];let j=0;for(let i=1;i<t.length-1;i++){if(keep.has(i))continue;while(idx[j+1]<i)j++;const a=idx[j],b=idx[j+1],w=(t[i]-t[a])/(t[b]-t[a]);for(let c=0;c<3;c++)errors.push(rgb[a][c]*(1-w)+rgb[b][c]*w-rgb[i][c])}return {rmse:Math.sqrt(errors.reduce((s,x)=>s+x*x,0)/errors.length),max_gap_hours:Math.max(...idx.slice(1).map((v,i)=>(t[v]-t[idx[i]])/3600000)),n_heldout:(t.length-idx.length)}}
function quantile(a,p){const s=[...a].sort((a,b)=>a-b),i=(s.length-1)*p,l=Math.floor(i),h=Math.ceil(i);return s[l]+(s[h]-s[l])*(i-l)}
function audit(obs,counts=[4,5,7]){if(new Set(obs.map(o=>o.identifier)).size!==obs.length)throw Error("duplicate identifiers");const t=obs.map(o=>Date.parse(o.date.replace(" ","T")+"Z"));const rgb=obs.map(o=>o.diskRgbPreview);if(!t.every((x,i)=>Number.isFinite(x)&&(i===0||x>t[i-1]))||!rgb.every(a=>a.length===3&&a.every(x=>Number.isFinite(x)&&x>=0&&x<=1)))throw Error("invalid observations");return counts.map(k=>{if(k<3||k>=obs.length)throw Error("invalid retained count");const all=combinations(obs.length-2,k-2).map(a=>[0,...a.map(x=>x+1),obs.length-1]);const scored=all.map(idx=>({idx,...evaluate(t,rgb,idx)}));const even=Array.from({length:k},(_,i)=>Math.round(i*(obs.length-1)/(k-1)));const baseline=evaluate(t,rgb,even);const err=scored.map(s=>s.rmse);return {retained:k,n_schedules:scored.length,rmse_min:Math.min(...err),rmse_p10:quantile(err,.1),rmse_median:quantile(err,.5),rmse_p90:quantile(err,.9),rmse_max:Math.max(...err),even_rmse:baseline.rmse,even_max_gap_hours:baseline.max_gap_hours,even_percentile:100*err.filter(x=>x<=baseline.rmse+1e-15).length/err.length,even_ids:even.map(i=>obs[i].identifier)}})}
function test(){const t=[0,1,2,3,4],rgb=t.map(x=>[x,2*x,3*x]);if(evaluate(t,rgb,[0,2,4]).rmse!==0||combinations(5,2).length!==10||quantile([0,2],.25)!==.5)throw Error("analytic fixture")}
test();
const data=JSON.parse(readFileSync(new URL('../public/data/epic-2024-01-01.json',import.meta.url),'utf8'));
console.log(JSON.stringify(audit(data.observations),null,2));
// Equivalent functions executed in JS on the retained manifest; CLI/CI not yet verified.
// Summary: [{"retained":4,"n_schedules":55,"rmse_min":0.004822003757908113,"rmse_p10":0.005388765644131217,"rmse_median":0.006014432943413739,"rmse_p90":0.0070817805519283765,"rmse_max":0.008614214951075599,"even_rmse":0.005358807819768089,"even_max_gap_hours":7.2027777777777775,"even_percentile":10.909090909090908,"even_ids":["20240101005515","20240101080725","20240101151935","20240101223144"]},{"retained":5,"n_schedules":165,"rmse_min":0.003068458540736767,"rmse_p10":0.004463689138949294,"rmse_median":0.005925828879604014,"rmse_p90":0.0071854203862452585,"rmse_max":0.008639927033465587,"even_rmse":0.004331080422227858,"even_max_gap_hours":5.401944444444444,"even_percentile":8.484848484848484,"even_ids":["20240101005515","20240101061923","20240101114329","20240101170737","20240101223144"]},{"retained":7,"n_schedules":462,"rmse_min":0.0027256646967195844,"rmse_p10":0.0035563465047513646,"rmse_median":0.004799128077705541,"rmse_p90":0.006947692208287976,"rmse_max":0.008653102813471588,"even_rmse":0.004572741915282375,"even_max_gap_hours":3.6013888888888888,"even_percentile":40.90909090909091,"even_ids":["20240101005515","20240101043120","20240101080725","20240101114329","20240101151935","20240101185539","20240101223144"]}]
