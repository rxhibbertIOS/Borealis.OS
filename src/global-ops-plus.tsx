import { useEffect, useState } from "react";
import { Activity, Boxes, CalendarDays, ChevronDown, Clock3, Globe2, Route, Truck } from "lucide-react";
import { useSimulation } from "./simulation-engine";
import { notify, trackUniqueAchievement, unlockAchievement } from "./interactions";

const nodeNames=["Arctic Hub","Ribbon Bay","Sleigh Dock","Cocoa Reserve","Pacific Relay","Wish Mail","Aurora Grid","Toy Forge","Cloud Lane","Stable One","Europe Gate","Americas Gate"];
const points=(values:number[])=>values.map((value,index)=>`${(index/(values.length-1))*100},${91-((value-Math.min(...values))/(Math.max(...values)-Math.min(...values)||1))*77}`).join(" ");

function Trace({values,second}:{values:number[];second:number[]}){return <svg className="ops-trace" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 12H100M0 50H100M0 88H100"/><line className="trace-target" x1="0" y1="36" x2="100" y2="36"/><polyline points={points(values)} className="trace-main"/><polyline points={points(second)} className="trace-second"/></svg>}
function ForceGraph({tick}:{tick:number}){const nodePosition=(index:number)=>({x:72+((index*89+tick*3)%460),y:35+((index*59+tick*2)%190)});return <div className="force-graph"><svg viewBox="0 0 600 270" preserveAspectRatio="none"><g className="force-links">{nodeNames.map((_,i)=>{const point=nodePosition(i);return <line key={i} x1={300+(i%3-1)*30} y1={132+(i%4-2)*18} x2={point.x} y2={point.y}/>})}</g>{nodeNames.map((name,i)=>{const point=nodePosition(i),size=7+((i+tick)%4)*3;return <g className="force-node" key={name} style={{transform:`translate(${point.x}px, ${point.y}px)`}}><circle r={size+6}/><circle r={size}/><text x={size+7} y="3">{name}</text></g>})}<g className="force-center"><circle cx="300" cy="132" r="29"/><circle cx="300" cy="132" r="7"/><text x="300" y="176">NORTH POLE COMMAND</text></g></svg><div className="force-legend"><span><i/> active route</span><span><i/> live hub</span><span>{nodeNames.length+(tick%4)} nodes online</span></div></div>}

function Control({value,options,onChange,icon:Icon}:{value:string;options:string[];onChange:(value:string)=>void;icon?:typeof CalendarDays}){return <label className="ops-control">{Icon&&<Icon size={14}/>}<select value={value} onChange={event=>onChange(event.target.value)}>{options.map(option=><option key={option}>{option}</option>)}</select><ChevronDown size={13}/></label>}

export function GlobalOpsPlus(){
  const sim=useSimulation();
  const [history,setHistory]=useState(()=>Array.from({length:34},(_,i)=>37600+Math.sin(i/4)*2100+i*45));
  const [region,setRegion]=useState("Global"); const [shift,setShift]=useState("Twilight shift"); const [range,setRange]=useState("Last 6 hours"); const [department,setDepartment]=useState("All departments");
  const selectRegion=(value:string)=>{setRegion(value);unlockAchievement("ops-region");trackUniqueAchievement("ops-all-controls","region",5)};
  const selectDepartment=(value:string)=>{setDepartment(value);unlockAchievement("ops-department");trackUniqueAchievement("ops-all-controls","department",5)};
  const selectRange=(value:string)=>{setRange(value);unlockAchievement("ops-range");trackUniqueAchievement("ops-all-controls","range",5)};
  const selectShift=(value:string)=>{setShift(value);unlockAchievement("ops-shift");trackUniqueAchievement("ops-all-controls","shift",5)};
  const exportSnapshot=()=>{unlockAchievement("ops-snapshot");trackUniqueAchievement("ops-all-controls","snapshot",5);notify("Operations export queued",`A simulated ${region} operations snapshot is being prepared.`)};
  useEffect(()=>setHistory(old=>[...old.slice(-33),sim.metrics.wrapping]),[sim.tick,sim.metrics.wrapping]);
  const routeHistory=history.map((value,index)=>value*.94+Math.sin(index*.7)*1800);
  const spirit=[sim.metrics.spiritEurope,sim.metrics.spiritAmericas,sim.metrics.spiritAsia].map(value=>Math.max(0,Math.min(100,value)));
  const statuses=[["Procurement",sim.metrics.procurement,Boxes,"Supply lines"],["Manufacturing",sim.metrics.manufacturing,Activity,"Toy build cells"],["Wrapping",sim.metrics.wrapping,Boxes,"Gift finishing bays"],["Loading",sim.metrics.loading,Truck,"Sleigh staging"],["Routing",sim.metrics.routing,Route,"Sky corridors"]] as const;
  const visibleStatuses=department==="All departments"?statuses:statuses.filter(([label])=>label===department);
  const kpis=[{label:"Gift flow",value:`${(sim.metrics.wrapping/1000).toFixed(1)}K`,meta:"parcels / min",delta:`+${(1.8+sim.tick%9/10).toFixed(1)}%`},{label:"Route readiness",value:"99.2%",meta:`${region} corridor health`,delta:"+0.4%"},{label:"Elves on shift",value:(8204+sim.tick%130).toLocaleString(),meta:"across 42 divisions",delta:`+${14+sim.tick%9}`},{label:"Cocoa reserve",value:`${Math.min(100,sim.metrics.cocoa).toFixed(0)}%`,meta:"comfort capacity",delta:"Nominal"}];
  const supplies=[
    ["Star-paper reserve",`${(sim.metrics.stickyTape/1000).toFixed(0)}K`,74,"rolls in circulation"],
    ["Wish-mail intake",`${(sim.metrics.mail/1000000).toFixed(2)}M`,91,"letters indexed"],
    ["Aurora charge",`${sim.metrics.aurora.toFixed(0)}%`,sim.metrics.aurora,"skyway visibility"],
    ["Sleigh loading",`${(sim.metrics.loading/1000).toFixed(1)}K`,86,"crates staged"],
  ] as const;
  const dispatches=[
    ["Aurora 7", "Europe Gate", "Loading", "18:42"],
    ["Moonbeam 4", "Pacific Relay", "Routing", "19:05"],
    ["Comet 12", "Americas Gate", "Sealed", "19:18"],
  ];
  return <div className="ops-dashboard">
    <header className="ops-topbar"><div><div className="ops-breadcrumb"><Globe2 size={13}/> Borealis / Operations / Overview</div><h2>Global Operations</h2><p>North Pole command centre · live worldwide delivery telemetry</p></div><div className="ops-actions"><Control value={range} options={["Last 6 hours","Last 12 hours","Today"]} onChange={selectRange} icon={CalendarDays}/><Control value={shift} options={["Twilight shift","Day shift","Night shift"]} onChange={selectShift} icon={Clock3}/><span><i/> Live <b>{String(sim.tick).padStart(5,"0")}</b></span></div></header>
    <section className="ops-filterbar"><Control value={region} options={["Global","Arctic","Europe","Americas","Pacific","Asia"]} onChange={selectRegion}/><Control value={department} options={["All departments",...statuses.map(([label])=>label)]} onChange={selectDepartment}/><span>Viewing {range.toLowerCase()} · {shift.toLowerCase()}</span><button onClick={exportSnapshot}>Export snapshot</button></section>
    <section className="ops-kpis">{kpis.map(kpi=><article key={kpi.label}><span>{kpi.label}</span><b className="number-pulse">{kpi.value}</b><small>{kpi.meta}</small><em>↗ {kpi.delta}</em></article>)}</section>
    <main className="ops-layout">
      <section className="ops-card ops-flow"><header><div><b>Global wrapping flow</b><span>PARCELS PER MINUTE</span></div><button onClick={()=>notify("Flow monitor focused",`${region} throughput is within expected operating range.`)}>Live throughput <ChevronDown size={13}/></button></header><div className="ops-chart-stat"><b className="number-pulse">{(sim.metrics.wrapping/1000).toFixed(1)}K</b><span>+{(1.8+sim.tick%9/10).toFixed(1)}% <small>vs expected flow</small></span></div><Trace values={history} second={routeHistory}/><footer><span>18:00</span><span>19:00</span><span>20:00</span><span>21:00</span><span>22:00</span><span>23:00</span></footer></section>
      <section className="ops-card ops-network"><header><div><b>Route node network</b><span>ACTIVE MESH</span></div><strong><i/> {nodeNames.length+(sim.tick%4)} online</strong></header><ForceGraph tick={sim.tick}/></section>
      <section className="ops-card ops-departments"><header><div><b>Department operations</b><span>LIVE TELEMETRY</span></div><button onClick={()=>setDepartment("All departments")}>Reset filter</button></header><div className="ops-table"><div className="ops-table-head"><span>Department</span><span>Volume</span><span>Target</span><span>Status</span></div>{visibleStatuses.map(([label,value,Icon,description])=>{const target=88+(Number(value)%11);return <article key={label}><span><i><Icon size={14}/></i><b>{label}<small>{description}</small></b></span><strong className="number-pulse">{Number(value).toLocaleString(undefined,{maximumFractionDigits:0})}</strong><em><i style={{width:`${target}%`}}/></em><mark>Nominal</mark></article>})}</div></section>
      <section className="ops-card ops-spirit"><header><div><b>Christmas spirit index</b><span>REGIONAL SIGNAL</span></div></header><div className="ops-spirit-list">{["Europe","Americas","Asia"].map((label,index)=><article key={label}><div><b>{label}</b><span>Target 90%</span></div><strong className="number-pulse">{spirit[index].toFixed(0)}%</strong><i><em style={{width:`${spirit[index]}%`}}/></i></article>)}</div></section>
      <section className="ops-card ops-gifts"><header><div><b>Gift mix</b><span>QUALITY CONTROL</span></div></header><div className="donut-wrap"><div className="donut"><b>98.7%<small>quality</small></b></div><ul><li>Plush <b>38%</b></li><li>Books <b>24%</b></li><li>Craft <b>18%</b></li><li>Games <b>12%</b></li><li>Wonder <b>8%</b></li></ul></div></section>
      <section className="ops-card ops-supplies"><header><div><b>Materials &amp; capacity</b><span>RESOURCE PULSE</span></div><button onClick={()=>notify("Supply board refreshed","Every North Pole resource is still within its comfort range.")}>Refresh</button></header><div className="supply-grid">{supplies.map(([label,value,level,detail])=><article key={label}><span>{label}</span><b className="number-pulse">{value}</b><small>{detail}</small><i><em style={{width:`${Math.min(100,level)}%`}}/></i></article>)}</div></section>
      <section className="ops-card ops-dispatch"><header><div><b>Next sleigh dispatches</b><span>GLOBAL RUN SHEET</span></div><strong>{region} desk</strong></header><div className="dispatch-head"><span>Sleigh</span><span>Gate</span><span>State</span><span>ETA</span></div>{dispatches.map(([sleigh,gate,state,eta])=><article key={sleigh}><b>{sleigh}</b><span>{gate}</span><mark>{state}</mark><time>{eta}</time></article>)}</section>
      <section className="ops-card ops-feed"><header><div><b>Command feed</b><span>AUTO-ACKNOWLEDGED</span></div><button onClick={()=>notify("Command feed cleared","Fresh operation events will continue to stream in.")}>Clear</button></header>{sim.events.slice(0,5).map((event,index)=><article key={event}><i>{index===0?"●":"○"}</i><div><b>{event}</b><span>{index===0?"Now":"moments ago"}</span></div></article>)}</section>
    </main>
  </div>;
}
