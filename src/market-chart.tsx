import { useEffect, useState } from "react";
import { CategoryScale, Chart as ChartJS, Filler, LineElement, LinearScale, PointElement, Tooltip } from "chart.js";
import { Line } from "react-chartjs-2";
import { BarChart3 } from "lucide-react";
import { notify } from "./interactions";
import { useSimulation } from "./simulation-engine";
import { useAuroraVpn } from "./network-state";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);
const symbols=["ELF","COCO","RUD","TOY","AUR","BOW"];
const bases=[7284,196.4,418.7,301.8,612.2,154.6];
const initial=(base:number,index:number)=>Array.from({length:34},(_,i)=>Number((base+Math.sin((i+index*4)/4)*9+i*.75+((i*index+7)%5)).toFixed(2)));
function SmoothNumber({value}:{value:number}){const [shown,setShown]=useState(value);const [pulse,setPulse]=useState(false);useEffect(()=>{let raf=0;const from=shown,start=performance.now();setPulse(true);const animate=(now:number)=>{const t=Math.min(1,(now-start)/680);setShown(from+(value-from)*(1-(1-t)**3));if(t<1)raf=requestAnimationFrame(animate);else setTimeout(()=>setPulse(false),160)};raf=requestAnimationFrame(animate);return()=>cancelAnimationFrame(raf)},[value]);return <span className={pulse?"number-pulse":""}>{shown.toFixed(2)}</span>}
function MiniGraph({series,up}:{series:number[];up:boolean}){return <div className="mini-chart"><Line data={{labels:series.map((_,i)=>String(i)),datasets:[{data:series,borderColor:up?"#70f6d7":"#f477da",borderWidth:1.5,pointRadius:0,tension:.4}]}} options={{responsive:true,maintainAspectRatio:false,animation:{duration:850},plugins:{legend:{display:false},tooltip:{enabled:false}},scales:{x:{display:false},y:{display:false}}}}/></div>}
export function ChartMarket(){
  const { connected } = useAuroraVpn();
  const [symbol,setSymbol]=useState("ELF");
  const [history,setHistory]=useState<Record<string,number[]>>(()=>Object.fromEntries(symbols.map((s,i)=>[s,initial(bases[i],i)])));
  const { tick, markets }=useSimulation();
  useEffect(()=>{if(!tick)return;setHistory(old=>Object.fromEntries(symbols.map(s=>[s,[...old[s].slice(-33),markets[s]]])));},[tick,markets]);
  const values=history[symbol],current=values.at(-1)??0,previous=values.at(-2)??current,up=current>=previous;
  const data={labels:values.map((_,i)=>`${String(i).padStart(2,"0")}:00`),datasets:[{data:values,borderColor:up?"#70f6d7":"#f477da",backgroundColor:up?"rgba(80,239,204,.18)":"rgba(244,119,218,.16)",fill:true,tension:.4,pointRadius:0,borderWidth:3}]};
  return <><div className="app-kicker"><span><BarChart3 size={16}/> ELF EXCHANGE</span><span className={connected ? "online" : "offline-status"}>● {connected ? "LIVE MARKET" : "INSECURE FEED"}</span></div><div className="symbol-tabs">{symbols.map(item=><button key={item} className={symbol===item?"selected":""} onClick={()=>setSymbol(item)}>{item}</button>)}</div><section className="chart-card"><div><b>{symbol}</b><strong className={up?"up-text":"down-text"}><SmoothNumber value={current}/></strong><span>{up?"▲ Latest simulated tick up":"▼ Latest simulated tick down"}</span></div><div className="main-chart"><Line data={data} options={{responsive:true,maintainAspectRatio:false,animation:{duration:850},plugins:{legend:{display:false},tooltip:{enabled:true}},scales:{x:{display:false},y:{display:false}}}}/></div></section><div className="market-list">{symbols.map(item=>{const series=history[item];const price=series[series.length-1];const prior=series[series.length-2]??price;const positive=price>=prior;return <article key={item}><div><b>{item}</b><strong className={positive?"up-text":"down-text"}>{price.toFixed(2)} {positive?'▲':'▼'}</strong></div><MiniGraph series={series.slice(-18)} up={positive}/></article>})}</div><button className="action-button" onClick={()=>notify("Market watch added",`${symbol} is now glowing in your pretend watchlist.`)}><BarChart3 size={16}/> Add {symbol} to watchlist</button></>}
