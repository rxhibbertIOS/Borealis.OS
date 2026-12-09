import { useEffect, useRef, useState } from "react";
import { CloudSnow, Newspaper, ShoppingBag, ToyBrick, Wallet } from "lucide-react";
import { notify, unlockAchievement } from "./interactions";
import newsContent from "./content/news.json";
import toyLabContent from "./content/toy-lab.json";
import auroraBanner from "./img/Aurora Banner.png";
import blizzardBanner from "./img/Blizzard Banner.png";
import blizzardWarningBanner from "./img/Blizzard Warning Banner.png";
import clearNightBanner from "./img/Clear Night Banner.png";
import frostFogBanner from "./img/Frost Fog Banner.png";
import heavySnowBanner from "./img/Heavy Snow Banner.png";
import highWindBanner from "./img/High Wind Banner.png";
import iceCrystalBanner from "./img/Ice Crystal Sun Banner.png";
import lightSnowBanner from "./img/Light Snow Banner.png";
import moonlitClearBanner from "./img/Moonlit Clear Banner.png";
import overcastBanner from "./img/Overcast Banner.png";
import pinkDawnBanner from "./img/Pink Dawn Banner.png";

const {toys,stages,activeLabel}=toyLabContent;
type ToyCard={id:string;name:string;batch:number;stage:number};
export function ToyKanban(){const cursor=useRef(0);const [cards,setCards]=useState<ToyCard[]>(()=>{const count=12+Math.floor(Math.random()*7);cursor.current=count;return toys.slice(0,count).map(toy=>({...toy,stage:Math.floor(Math.random()*6)}))});const refresh=(items:ToyCard[])=>{const completed=items.find(item=>item.stage===6);if(!completed)return items;const next=toys[cursor.current%toys.length];cursor.current+=1;return [...items.filter(item=>item.id!==completed.id),{...next,stage:0}]};useEffect(()=>{const id=window.setInterval(()=>setCards(items=>{const picked=items[Math.floor(Math.random()*items.length)];const stage=Math.max(0,Math.min(6,picked.stage+(Math.random()>.18?1:-1)));return refresh(items.map(item=>item.id===picked.id?{...item,stage}:item))}),2200);return()=>clearInterval(id)},[]);const move=(id:string,stage:number)=>{setCards(items=>items.map(item=>item.id===id?{...item,stage}:item));unlockAchievement("workshop-drag")};return <><div className="app-kicker"><span><ToyBrick size={16}/> WORKSHOP PIPELINE</span><span className="online">● {activeLabel}</span></div><div className="kanban jira-board">{stages.slice(0,6).map((stage,index)=><section key={stage} onDragOver={event=>event.preventDefault()} onDrop={event=>move(event.dataTransfer.getData("text/toy"),index)}><header><b>{stage}</b><span>{cards.filter(card=>card.stage===index).length}</span></header><div className="kanban-cards">{cards.filter(card=>card.stage===index).map(card=><article key={card.id} draggable onDragStart={event=>event.dataTransfer.setData("text/toy",card.id)}><span>{card.name}</span><small>TOY-{card.batch}</small><em>{index===0?"Discovery":index===4?"Joy check":"Workshop"}</em></article>)}</div></section>)}</div><p className="queue-foot">Drag a toy card between columns. Completed toys clear for global delivery and a new idea arrives in Research.</p></>}
type WeatherCondition = { name: string; banner: string; summary: string; snow: number; note: string };
const weatherConditions: WeatherCondition[] = [
  { name: "Clear polar night", banner: clearNightBanner, summary: "Stars sharp above crisp snow", snow: 4, note: "Excellent starlight navigation." },
  { name: "Aurora active", banner: auroraBanner, summary: "Green-violet lights over the ice", snow: 12, note: "Aurora watch: route mesh clear." },
  { name: "Light snowfall", banner: lightSnowBanner, summary: "Soft flurries, calm blue air", snow: 48, note: "Gentle runway brushing advised." },
  { name: "Heavy snow", banner: heavySnowBanner, summary: "Driving snow across the flats", snow: 81, note: "Use beacon-led route planning." },
  { name: "Arctic overcast", banner: overcastBanner, summary: "Silver cloud over the snowfield", snow: 24, note: "Stable, low-contrast conditions." },
  { name: "High wind", banner: highWindBanner, summary: "Blowing snow in the upper corridor", snow: 37, note: "Secure loose ribbons and hats." },
  { name: "Ice crystal sun", banner: iceCrystalBanner, summary: "Haloed sun and diamond dust", snow: 7, note: "Bright conditions; goggles recommended." },
  { name: "Pink dawn", banner: pinkDawnBanner, summary: "Warm horizon, blue-hour shadows", snow: 16, note: "A calm start for the morning shift." },
  { name: "Frost fog", banner: frostFogBanner, summary: "Soft ice haze over the runway", snow: 19, note: "Keep the guidance bells lit." },
  { name: "Blizzard warning", banner: blizzardWarningBanner, summary: "Storm clouds building rapidly", snow: 92, note: "Amber advisory for non-essential flights." },
  { name: "Moonlit flight window", banner: moonlitClearBanner, summary: "Clear moonlight across the ice", snow: 3, note: "An exceptional sleigh window." },
  { name: "Blizzard whiteout", banner: blizzardBanner, summary: "Almost total whiteout", snow: 98, note: "Ground crews only until conditions lift." },
];
const weekDays = ["Today", "Tomorrow", "Friday", "Saturday", "Sunday"];
export function WeatherPlus(){
  const [seed]=useState(()=>Math.floor(Math.random()*99));
  const [unit,setUnit]=useState("C");
  const [view,setView]=useState<"current"|"forecast">("current");
  const [wind,setWind]=useState(18+seed%34);
  const [windHeading,setWindHeading]=useState((seed*17)%360);
  useEffect(()=>{const id=window.setInterval(()=>{setWind(v=>Math.max(8,Math.min(70,v+(Math.random()>.5?1:-1))));setWindHeading(degrees=>{const occasionalTurn=Math.random()<.16;const change=occasionalTurn?(Math.random()>.5?1:-1)*(55+Math.random()*105):(Math.random()-.5)*24;return (degrees+change+360)%360})},1600);return()=>clearInterval(id)},[]);
  const c=-19+seed%12;
  const formatTemp=(value:number)=>unit==="F"?`${Math.round(value*1.8+32)}°F`:unit==="K"?`${Math.round(value+273.15)} K`:`${value}°C`;
  const current=weatherConditions[seed%weatherConditions.length];
  const data=[['Temperature',formatTemp(c)],['Wind chill',formatTemp(c-11)],['Wind speed',`${wind} km/h`],['Humidity',`${54+seed%35}%`],['Snow chance',`${current.snow}%`],['Aurora analysis',seed%2?'High activity':'Moderate activity'],['Jetstream stability',`${72+seed%23}%`],['Flight advisory',current.snow>80?'Amber: gusts':'Clear with care']];
  const forecast=weekDays.map((day,index)=>{const condition=weatherConditions[(seed+index*3)%weatherConditions.length];const high=c+4-index;return {day,condition,high,low:high-(5+index%3),wind:Math.max(9,wind-6+index*4)}});
  return <>
    <div className="app-kicker"><span><CloudSnow size={16}/> POLAR WEATHER</span><select value={unit} onChange={e=>setUnit(e.target.value)} aria-label="Temperature unit"><option value="C">Celsius</option><option value="F">Fahrenheit</option><option value="K">Kelvin</option></select></div>
    <div className="weather-view-tabs" role="tablist" aria-label="Weather view"><button role="tab" aria-selected={view==="current"} className={view==="current"?"active":""} onClick={()=>setView("current")}>Current conditions</button><button role="tab" aria-selected={view==="forecast"} className={view==="forecast"?"active":""} onClick={()=>setView("forecast")}>5-day forecast</button></div>
    {view==="current" ? <><section className="weather-banner" style={{backgroundImage:`linear-gradient(90deg,rgba(5,14,47,.9),rgba(5,14,47,.22)),url(${current.banner})`}}><div className="weather-banner-copy"><span>LIVE AT NORTH POLE 01</span><h2>{current.name}</h2><p>{current.summary}</p></div><div className="weather-banner-readouts"><b className="weather-temperature">{formatTemp(c)}</b><div className="weather-wind-readout"><span>WIND CORRIDOR</span><div><b className="wind-arrow" style={{transform:`rotate(${windHeading}deg)`}}>➜</b><strong className="weather-wind">{wind} km/h</strong></div></div></div></section><div className="weather-grid">{data.map(([label,value])=><article key={label}><span>{label}</span><b className={label==='Wind speed'?"weather-wind":""}>{value}</b></article>)}</div><p className="weather-note"><span>FLIGHT DESK NOTE</span>{current.note}</p></> : <section className="forecast-grid">{forecast.map(({day,condition,high,low,wind:dailyWind})=><article key={day}><div className="forecast-image" style={{backgroundImage:`linear-gradient(180deg,transparent,rgba(6,14,47,.88)),url(${condition.banner})`}}><b>{day}</b><span>{condition.name}</span></div><div className="forecast-readout"><strong>{formatTemp(high)} <i>/ {formatTemp(low)}</i></strong><span>{condition.snow}% snow · {dailyWind} km/h wind</span><small>{condition.note}</small></div></article>)}</section>}
  </>}
const newsArticles=newsContent.articles;
export function NewsCarousel(){
  const [offset,setOffset]=useState(0);const [open,setOpen]=useState<number|null>(null);const [liked,setLiked]=useState<number[]>([]);
  useEffect(()=>{const id=setInterval(()=>setOffset(x=>(x+1)%newsArticles.length),4500);return()=>clearInterval(id)},[]);
  const visible=[0,1,2,3].map(i=>(offset+i)%newsArticles.length);
  const ticker=`NORTH POLE WIRE · ${newsArticles[offset].headline} · LIVE BULLETIN DESK · `;
  return <><div className="news-ticker" aria-label={ticker}><div><span>{ticker}</span><span aria-hidden="true">{ticker}</span></div></div><div className="app-kicker"><span><Newspaper size={16}/> NORTH POLE NEWS</span><span>12.8M READERS</span></div><div className="news-carousel">{visible.map(i=>{const article=newsArticles[i];return <article key={article.id} onClick={()=>setOpen(i)}><span>{article.publication}</span><h3>{article.headline}</h3><p>{article.readCount.toLocaleString()} reads · {article.reactions} elf reactions</p></article>})}</div>{open!==null&&<section className="article-reader"><button onClick={()=>setOpen(null)}>×</button><span>{newsArticles[open].publication.toUpperCase()}</span><h2>{newsArticles[open].headline}</h2><p>{newsArticles[open].body}</p><button onClick={()=>{setLiked(x=>x.includes(open)?x.filter(y=>y!==open):[...x,open]);notify("Reaction recorded","Your elf reaction has joined the newsroom.")}}>{liked.includes(open)?'♥ Reacted':'♡ React'}</button></section>}</>;
}
export function ElfWallet(){const [cash,setCash]=useState(12450);const [holding,setHolding]=useState(22);const [price,setPrice]=useState(154.6);useEffect(()=>{const id=setInterval(()=>setPrice(p=>Number((p+(Math.random()-.48)*2.2).toFixed(2))),1100);return()=>clearInterval(id)},[]);const buy=()=>{if(cash<price)return notify("Not enough snowflakes","Your wallet needs more funds.");setCash(c=>c-price);setHolding(h=>h+1);notify("Purchase complete","One BOW share added to your pretend portfolio.")};const sell=()=>{if(!holding)return;setCash(c=>c+price);setHolding(h=>h-1);notify("Sale complete","One BOW share sold at the live elf rate.")};return <><div className="app-kicker"><span><Wallet size={16}/> ELF WALLET</span><span className="online">● NORTH POLE CREDITS</span></div><div className="wallet-card"><span>AVAILABLE FUNDS</span><b>❄ {cash.toFixed(2)}</b><small>Portfolio value: ❄ {(cash+holding*price).toFixed(2)}</small></div><div className="holding"><b>BOW · {holding} shares</b><span>❄ {price.toFixed(2)} each</span></div><div className="buy-sell"><button onClick={buy}><ShoppingBag size={16}/> Buy one</button><button onClick={sell}>Sell one</button></div></>}
