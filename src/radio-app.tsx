import { useEffect, useRef, useState } from "react";
import { Heart, Home, ListMusic, Music2, Pause, Play, Search, SkipBack, SkipForward, Volume2 } from "lucide-react";
import christmasRocks from "./audio/christmas_rocks.mp3";
import cosyClassical from "./audio/cosy_classical.mp3";
import jollyBop from "./audio/jolly_bop.mp3";
import { notify, trackUniqueAchievement, unlockAchievement } from "./interactions";

const stations = [
  { name: "Christmas Rocks!", src: christmasRocks, subtitle: "Big guitars for the workshop floor", genre: "North Pole rock", cover: "rocks" },
  { name: "Cosy Classical", src: cosyClassical, subtitle: "A warm, twinkly fireside station", genre: "Fireside classical", cover: "classical" },
  { name: "Jolly Bop", src: jollyBop, subtitle: "Bright pop for wrapping at speed", genre: "Festive pop", cover: "bop" },
];
const madeFor = ["Aurora Afterglow", "Rapid Wrapping Mix", "Cocoa Break Radio", "Reindeer Runway"];

export function RadioApp(){
  const [stationIndex,setStationIndex]=useState(0); const [playing,setPlaying]=useState(false); const [liked,setLiked]=useState(false); const [elapsed,setElapsed]=useState(0); const audio=useRef<HTMLAudioElement|null>(null);
  const station=stations[stationIndex];
  const start=async()=>{if(!audio.current)return;try{await audio.current.play();setPlaying(true);unlockAchievement("music-play");trackUniqueAchievement("music-all",station.name,stations.length);notify("JetStream playing",`${station.name} is live across the North Pole.`)}catch{notify("Press play again","Your browser needs a direct sound permission gesture.")}};
  const stop=()=>{audio.current?.pause();setPlaying(false);notify("JetStream paused","The workshop is quiet again.")};
  const switchStation=async(index:number)=>{setStationIndex(index);setLiked(false);if(!audio.current)return;audio.current.src=stations[index].src;audio.current.load();notify("Station tuned",stations[index].name);if(playing){try{await audio.current.play();trackUniqueAchievement("music-all",stations[index].name,stations.length)}catch{setPlaying(false)}}};
  useEffect(()=>{if(!playing)return;const id=window.setInterval(()=>setElapsed(value=>value+1),1000);return()=>window.clearInterval(id)},[playing]);
  useEffect(()=>{if(elapsed>=600)unlockAchievement("music-ten-minutes")},[elapsed]); useEffect(()=>()=>{audio.current?.pause()},[]);
  return <div className="jetstream"><audio ref={audio} src={station.src} loop preload="metadata"/>
    <aside className="jetstream-sidebar"><b><Music2 size={18}/> JETSTREAM</b><button className="active"><Home size={16}/> Home</button><button><Search size={16}/> Search</button><button><ListMusic size={16}/> Your library</button><hr/><small>YOUR STATIONS</small>{stations.map((item,index)=><button className={stationIndex===index?"station-active":""} onClick={()=>switchStation(index)} key={item.name}><span className={`station-dot ${item.cover}`}/>{item.name}</button>)}</aside>
    <main className="jetstream-main borealis-scroll"><header><div><span>NOW BROADCASTING</span><h2>Good {new Date().getHours()<12?"morning":new Date().getHours()<18?"afternoon":"evening"}, {station.name}</h2></div><button className={liked?"liked":""} onClick={()=>setLiked(value=>!value)} aria-label="Like current station"><Heart size={18} fill={liked?"currentColor":"none"}/></button></header>
      <section className={`jetstream-feature ${station.cover}`}><div className="station-cover"><Music2 size={44}/></div><div><span>LIVE STATION · {station.genre.toUpperCase()}</span><h1>{station.name}</h1><p>{station.subtitle}</p><button onClick={playing?stop:start}>{playing?<Pause size={17}/>:<Play size={17} fill="currentColor"/>}{playing?"Pause broadcast":"Play live"}</button></div></section>
      <section><div className="jetstream-section-title"><h3>Made for this shift</h3><span>View all</span></div><div className="jetstream-cards">{madeFor.map((title,index)=><button key={title} onClick={()=>switchStation(index%stations.length)}><div className={`mix-cover mix-${index}`}><Music2 size={27}/></div><b>{title}</b><span>{stations[index%stations.length].genre}</span></button>)}</div></section>
      <section className="jetstream-queue"><div className="jetstream-section-title"><h3>Up next</h3><span>Live queue</span></div>{[station,...stations.filter((_,index)=>index!==stationIndex)].map((item,index)=><button key={`${item.name}-${index}`} onClick={()=>switchStation(stations.indexOf(item))}><span>{String(index+1).padStart(2,"0")}</span><i className={`queue-cover ${item.cover}`}><Music2 size={14}/></i><div><b>{index===0?"Live from JetStream":item.name}</b><small>{item.subtitle}</small></div><em>{index===0?"ON AIR":"Queued"}</em></button>)}</section>
    </main>
    <footer className="jetstream-player"><div className={`player-cover ${station.cover}`}><Music2 size={17}/></div><div className="player-title"><b>{station.name}</b><span>{station.genre} · Live stream</span></div><div className="player-controls"><button onClick={()=>switchStation((stationIndex+stations.length-1)%stations.length)} aria-label="Previous station"><SkipBack size={17}/></button><button className="player-play" onClick={playing?stop:start} aria-label={playing?"Pause":"Play"}>{playing?<Pause size={18}/>:<Play size={18} fill="currentColor"/>}</button><button onClick={()=>switchStation((stationIndex+1)%stations.length)} aria-label="Next station"><SkipForward size={17}/></button></div><div className="player-progress"><span>{String(Math.floor(elapsed/60)).padStart(2,"0")}:{String(elapsed%60).padStart(2,"0")}</span><i><em style={{width:`${(elapsed%180)/1.8}%`}}/></i><span>LIVE</span></div><Volume2 size={17}/></footer>
  </div>
}
