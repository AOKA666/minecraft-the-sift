"use client";
import { useEffect, useState } from "react";
import records from "@/lib/sift-records.json";

export function Evidence({ timeline = false }) {
  const [query, search] = useState("");
  const [game, select] = useState("");
  const [since, changeDate] = useState("");
  useEffect(() => {
    if (!timeline) search(new URLSearchParams(window.location.search).get("q") ?? "");
  }, [timeline]);
  const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const exact = records.find(r => r.title === query);
  const results = records.filter(r => {
    const text = [r.title,r.date,r.game,r.body,r.tags].join(" ").toLowerCase();
    return (!timeline || (r.date && r.date > since)) &&
      (!game || r.game === game) && (exact ? r === exact : terms.every(term => text.includes(term)));
  }).reverse();
  return <div className="sift-tools">
    <div className="sift-controls">
      {timeline ? <label>Changes after<input type="date" value={since} onChange={e=>changeDate(e.target.value)} /></label> :
        <label>Keyword or date<input type="search" placeholder="Try portal, Blub or 2027" value={query} onChange={e=>search(e.target.value)} /></label>}
      <label>Game or status<select value={game} onChange={e=>select(e.target.value)}>
        <option value="">All records</option>
        {(timeline ? ["Vanilla","Dungeons II"] : ["Vanilla","Dungeons II","Mod","Unverified"]).map(g=><option key={g}>{g}</option>)}
      </select></label>
      <button onClick={()=>{select("");search("");changeDate("")}}>Reset</button>
    </div>
    <p role="status">{results.length ? results.length + " matching records" : "No matches. Try a shorter keyword or reset filters."} · Checked Dec 26, 2026</p>
    <div className="sift-grid">{results.map(r=><article key={r.title}>
      <small>{r.game} {r.date && " · "+r.date}</small>
      <h3>{r.title}</h3><p>{r.body}</p>
      <a href={r.url}>View source ↗</a>
      {" · "}<a href={"/tools/fact-checker/?q="+encodeURIComponent(r.title)}>Link to claim</a>
    </article>)}</div>
  </div>
}

const tasks = ["Find the Ancient City center","Bring one Goat Horn","Gather eight Note Blocks","Call the Singer and check all eight blocks","Place and tune the Note Blocks","Complete the puzzle and enter"];
const storageKey = "sift-mielons-v1";
export function Checklist(){
  const [mask,setMask] = useState(0);
  const [local,available] = useState(true);
  useEffect(()=>{
    try { setMask(Number(localStorage.getItem(storageKey)) & 63) }
    catch { available(false) }
  },[]);
  function save(value:number){
    setMask(value);
    try { localStorage.setItem(storageKey,String(value)) }
    catch { available(false) }
  }
  const count = tasks.filter((_,i)=>mask & (1<<i)).length;
  return <div className="sift-tools">
    <strong aria-live="polite">{count} of {tasks.length} complete</strong>
    <progress aria-label="Portal progress" value={count} max={tasks.length}/>
    {tasks.map((task,i)=><label key={task}><input type="checkbox" checked={!!(mask & (1<<i))} onChange={()=>save(mask ^ (1<<i))}/> {task}</label>)}
    <button onClick={()=>save(0)}>Reset checklist</button>
    {!local && <p>Storage unavailable. Progress lasts until you leave.</p>}
  </div>
}
