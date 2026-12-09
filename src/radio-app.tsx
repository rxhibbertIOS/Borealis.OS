import { useEffect, useRef, useState } from "react";
import { Music2 } from "lucide-react";
import christmasRocks from "./audio/christmas_rocks.mp3";
import cosyClassical from "./audio/cosy_classical.mp3";
import jollyBop from "./audio/jolly_bop.mp3";
import { notify } from "./interactions";

const stations = [
  { name: "Christmas Rocks!", src: christmasRocks, subtitle: "Big guitars for the workshop floor" },
  { name: "Cosy Classical", src: cosyClassical, subtitle: "A warm, twinkly fireside station" },
  { name: "Jolly Bop", src: jollyBop, subtitle: "Bright pop for wrapping at speed" },
];

export function RadioApp(){
  const [stationIndex,setStationIndex]=useState(0); const [playing,setPlaying]=useState(false); const audio=useRef<HTMLAudioElement|null>(null);
  const station=stations[stationIndex];
  const start=async()=>{if(!audio.current)return;try{await audio.current.play();setPlaying(true);notify("North Pole Radio playing",`${station.name} is playing on repeat.`)}catch{notify("Press play again","Your browser needs a direct sound permission gesture.")}};
  const stop=()=>{audio.current?.pause();setPlaying(false);notify("Radio paused","The workshop is quiet again.")};
  const switchStation=async(index:number)=>{setStationIndex(index);if(!audio.current)return;audio.current.src=stations[index].src;audio.current.load();notify("Station tuned",stations[index].name);if(playing){try{await audio.current.play()}catch{setPlaying(false)}}};
  useEffect(()=>()=>{audio.current?.pause()},[]);
  return <><audio ref={audio} src={station.src} loop preload="metadata"/><div className="app-kicker"><span><Music2 size={16}/> NORTH POLE RADIO</span><span className={playing?"online":""}>{playing?"● LIVE":"PAUSED"}</span></div><div className="album"><Music2 size={52}/><div className="sound-bars"><i/><i/><i/><i/><i/></div></div><h2 className="station-name">{station.name}</h2><p className="station-sub">{station.subtitle}</p><div className="station-tabs">{stations.map((item,index)=><button onClick={()=>switchStation(index)} className={stationIndex===index?"selected":""} key={item.name}>{item.name}</button>)}</div><button className="play-button" onClick={playing?stop:start}>{playing?'Ⅱ Stop radio':'▶ Play on repeat'}</button></>
}
