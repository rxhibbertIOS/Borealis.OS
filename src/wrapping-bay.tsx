import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Gift, Sparkles } from "lucide-react";
import wrappingContent from "./content/wrapping.json";
import { useAuroraVpn } from "./network-state";

type Job={id:number;name:string;place:string;gift:string;progress:number;complete?:boolean};
const {names,places,gifts,metrics}=wrappingContent;
const makeJob=(id:number):Job=>({id,name:names[id%names.length],place:places[(id*3)%places.length],gift:gifts[(id*5)%gifts.length],progress:16+(id*11)%62});
export function WrappingBay(){
  const { connected }=useAuroraVpn();
  const pool=useRef(Array.from({length:metrics.poolSize},(_,i)=>makeJob(i+1)));
  const [jobs,setJobs]=useState(()=>pool.current.splice(0,metrics.visibleJobs));
  const [count,setCount]=useState(metrics.preparedBase);
  useEffect(()=>{if(!connected)return;const id=window.setInterval(()=>{setCount(n=>n+Math.floor(91+Math.random()*185));setJobs(items=>items.map((job,index)=>{if(job.complete)return job;const progress=Math.min(100,job.progress+3+Math.floor(Math.random()*6)+index%3);return progress===100?{...job,progress,complete:true}:{...job,progress}}))},700);return()=>clearInterval(id)},[connected]);
  const completeIds=jobs.filter(job=>job.complete).map(job=>job.id).join(",");
  useEffect(()=>{if(!connected||!completeIds)return;const id=window.setTimeout(()=>setJobs(items=>items.map(job=>{if(!job.complete)return job;pool.current.push({...job,progress:12+(job.id*7)%65,complete:false});if(pool.current.length<30)pool.current.push(...Array.from({length:210},(_,i)=>makeJob(job.id+1000+i)));return pool.current.shift()!})),1100);return()=>clearTimeout(id)},[completeIds,connected]);
  return <><div className="app-kicker"><span><Sparkles size={16}/> GLOBAL WRAP NETWORK</span><span className={connected?"online":"offline-status"}>● {connected?"LIVE QUEUE":"QUEUE DISCONNECTED"}</span></div><div className="stat-row"><div><b className="number-pulse">{count.toLocaleString()}</b><span>gifts prepared</span></div><div><b>{(metrics.wrappingBase+(count%9000)).toLocaleString()}</b><span>wrapping now</span></div><div><b>{metrics.sparkleScore}</b><span>sparkle score</span></div></div><div className="joblist live-joblist">{jobs.map(job=><article className={`job live-job ${job.complete?"job-complete":""}`} key={job.id}><div className="avatar">{job.name[0]}</div><div className="job-main"><b>{job.name} · {job.gift}</b><span>{job.place} · bay {(job.id%24)+1}</span><div className="progress"><i style={{width:`${job.progress}%`}}/></div></div><div className="job-status">{job.complete?<><CheckCircle2 size={16}/><b>Verified</b></>:<><span>wrapping</span><b>{job.progress}%</b></>}</div></article>)}</div><p className="queue-foot"><Gift size={14}/> {connected?`${pool.current.length.toLocaleString()} prepared global jobs waiting in this live queue.`:"Queue updates are paused until AuroraVPN reconnects."}</p></>;
}
