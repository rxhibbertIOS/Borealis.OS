import { useEffect, useRef, useState } from "react";
import { CheckCircle2, LockKeyhole, ShieldCheck, WifiOff } from "lucide-react";
import { notify } from "./interactions";
import { setAuroraVpnConnected, useAuroraVpn } from "./network-state";

const stages = ["Contacting Aurora relay…", "Authenticating polar credentials…", "Negotiating frost-tunnel encryption…", "Verifying North Pole route mesh…", "AuroraVPN protected connection established."];

export function AuroraVpn(){
  const { connected } = useAuroraVpn(); const [stage,setStage]=useState(-1); const timers=useRef<number[]>([]);
  useEffect(()=>()=>timers.current.forEach(window.clearTimeout),[]);
  const disconnect=()=>{timers.current.forEach(window.clearTimeout);timers.current=[];setStage(-1);setAuroraVpnConnected(false);notify("AuroraVPN disconnected","North Pole traffic is now travelling without its frost tunnel.")};
  const reconnect=()=>{
    if(stage>=0)return;
    setAuroraVpnConnected(false);
    setStage(0);
    stages.forEach((_,index)=>{
      timers.current.push(window.setTimeout(()=>{
        setStage(index);
        if(index===stages.length-1){
          setAuroraVpnConnected(true);
          notify("AuroraVPN connected","Polar Net is encrypted and protected again.");
          timers.current.push(window.setTimeout(()=>setStage(-1),1300));
        }
      },index*780));
    });
  };
  const reconnecting=stage>=0; const status=reconnecting?stages[stage]:connected?"Protected connection active.":"Connection is not protected.";
  return <div className="aurora-vpn"><header><div className={`vpn-shield ${connected&&!reconnecting?"protected":"offline"}`}>{connected&&!reconnecting?<ShieldCheck size={35}/>:<WifiOff size={35}/>}</div><div><span>AURORA NETWORK SECURITY</span><h2>AuroraVPN</h2><p>{status}</p></div><i className={connected&&!reconnecting?"protected":"offline"}>{connected&&!reconnecting?"PROTECTED":"UNPROTECTED"}</i></header><section><div className="vpn-target"><LockKeyhole size={17}/><div><b>Automatic polar selection</b><span>North Pole relay · arctic-gateway-01</span></div></div>{reconnecting&&<div className="vpn-progress"><div><span>{stages[stage]}</span><b>{Math.min(100,Math.round((stage+1)/stages.length*100))}%</b></div><i><em style={{width:`${Math.min(100,(stage+1)/stages.length*100)}%`}}/></i></div>}<button className={connected&&!reconnecting?"disconnect":"connect"} onClick={connected&&!reconnecting?disconnect:reconnect} disabled={reconnecting}>{connected&&!reconnecting?"Disconnect":reconnecting?"Securing connection…":"Reconnect securely"}</button></section><footer><CheckCircle2 size={15}/>{connected&&!reconnecting?"All Borealis traffic is protected by AuroraVPN.":"Encryption and live feeds are unavailable while disconnected."}</footer></div>;
}
