import { useSyncExternalStore } from "react";
import { getBorealisWorldState } from "./network-state";

export type SimulationState={tick:number;metrics:Record<string,number>;events:string[];markets:Record<string,number>;newsIndex:number};
const metricSeeds={procurement:88214,manufacturing:664901,wrapping:39241,loading:18432,routing:9912,stickyTape:782401,cocoa:86,spiritEurope:91,spiritAmericas:88,spiritAsia:94,aurora:77,mail:1284902};
let state:SimulationState={tick:0,metrics:metricSeeds,events:["Global North Pole simulation online."],markets:{ELF:7284,COCO:196,RUD:419,TOY:302,AUR:612,BOW:155},newsIndex:0};
const subscribers=new Set<()=>void>();
const emit=()=>subscribers.forEach(fn=>fn());
setInterval(()=>{if(!getBorealisWorldState().vpnConnected)return;const metrics=Object.fromEntries(Object.entries(state.metrics).map(([key,value])=>{const delta=key==="stickyTape"?-Math.floor(Math.random()*110):key==="cocoa"?(Math.random()-.45)*2:(Math.random()-.47)*(value>1000?Math.max(4,value*.003):4);return[key,Math.max(1,Number((value+delta).toFixed(1)))]}));const markets=Object.fromEntries(Object.entries(state.markets).map(([key,value])=>[key,Number((value+(Math.random()-.47)*(key==="ELF"?12:3)).toFixed(2))]));const event=["Procurement convoy checked in at Arctic Hub.","Cocoa pressure valve passed its comfort test.","Route mesh recalibrated over the Pacific.","Manufacturing cleared a fresh toy batch.","Reindeer Logistics filed a hoofprint report."][state.tick%5];state={tick:state.tick+1,metrics,markets,newsIndex:(state.newsIndex+1)%100,events:[event,...state.events].slice(0,50)};emit()},1100);
export const useSimulation=()=>useSyncExternalStore(fn=>{subscribers.add(fn);return()=>subscribers.delete(fn)},()=>state,()=>state);
