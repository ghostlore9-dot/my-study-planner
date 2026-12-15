import {useEffect,useState,useCallback,useRef} from 'react'
import {createClient} from '@supabase/supabase-js'
import {Home,CalendarClock,GraduationCap,Clock,ListChecks,FileText,Shield,Moon,Sun,Bell,Trash2,Pencil,Plus} from 'lucide-react'
const url=import.meta.env.VITE_SUPABASE_URL,key=import.meta.env.VITE_SUPABASE_ANON_KEY
const configured=!!(url&&key)
const sb:any=configured?createClient(url,key):null
const DAYS=['Saturday','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday']
const PR=['low','medium','high']
const TZ='Asia/Dhaka'
const T:any={
exams:{label:'Exams',o:'exam_at',f:[['title','Title','text'],['subject','Subject','text'],['exam_at','Date & time (Dhaka)','datetime-local'],['duration_min','Duration (min)','number'],['location','Room / location','text'],['description','Description','textarea']]},
classes:{label:'Classes',o:'start_time',f:[['subject','Subject','text'],['day','Day','select',DAYS],['teacher','Teacher','text'],['start_time','Start','time'],['end_time','End','time'],['room','Classroom','text'],['notes','Notes','textarea']]},
routines:{label:'Daily routine',o:'start_time',f:[['title','Activity','text'],['subject','Subject','text'],['start_time','Start','time'],['end_time','End','time'],['priority','Priority','select',PR],['description','Description','textarea']]},
tasks:{label:'Study tasks',o:'deadline',f:[['title','Task','text'],['subject','Subject','text'],['deadline','Deadline','date'],['priority','Priority','select',PR],['done','Completed','checkbox']]},
notes:{label:'Notes & announcements',o:'created_at',f:[['title','Title','text'],['kind','Type','select',['note','announcement','important question','exam instruction','material']],['body','Content','textarea'],['file_url','File URL (optional)','text']]},
settings:{o:'id'}}
const fmt=(k:string,v:any)=>v==null||v===''?'':k==='exam_at'?new Date(v).toLocaleString('en-GB',{timeZone:TZ,dateStyle:'medium',timeStyle:'short'}):k==='day'?DAYS[v]:typeof v==='boolean'?(v?'✓ done':'pending'):k==='duration_min'?v+' min':String(v).slice(0,k==='time'?5:80)
const toLocalInput=(iso:string)=>iso?new Date(new Date(iso).getTime()+6*36e5).toISOString().slice(0,16):''

function useTable(t:string){const[rows,set]=useState<any[]>([]);const[err,setE]=useState('')
const load=useCallback(async()=>{if(!configured)return;const{data,error}=await sb.from(t).select('*').order(T[t].o,{ascending:true});error?setE(error.message):set(data||[])},[t])
useEffect(()=>{load();if(!configured)return;const ch=sb.channel('rt-'+t+Math.random()).on('postgres_changes',{event:'*',schema:'public',table:t},load).subscribe();return()=>{sb.removeChannel(ch)}},[load])
return{rows,err,load}}

function Countdown({exam}:any){const[n,setN]=useState(Date.now());useEffect(()=>{const i=setInterval(()=>setN(Date.now()),1000);return()=>clearInterval(i)},[])
const d=Math.max(0,new Date(exam.exam_at).getTime()-n),p=(x:number)=>String(x).padStart(2,'0')
const u=[['Days',Math.floor(d/864e5)],['Hours',Math.floor(d/36e5)%24],['Minutes',Math.floor(d/6e4)%60],['Seconds',Math.floor(d/1e3)%60]]
return <div className="grid grid-cols-4 gap-2 mt-3">{u.map(([l,v]:any)=><div key={l} className="rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white text-center py-3"><div className="text-2xl md:text-4xl font-bold tabular-nums">{p(v)}</div><div className="text-xs opacity-80">{l}</div></div>)}</div>}

function Crud({t,admin}:any){const c=T[t],{rows,err,load}=useTable(t),[ed,setEd]=useState<any>(null),[msg,setMsg]=useState('')
const save=async(e:any)=>{e.preventDefault();const fd=new FormData(e.target),o:any={}
c.f.forEach(([k,,ty]:any)=>{let v:any=fd.get(k);if(ty==='checkbox')v=v==='on';else if(v==='')v=null;else if(ty==='datetime-local')v=new Date(v+':00+06:00').toISOString();else if(ty==='number'||k==='day')v=Number(v);o[k]=v})
const q=ed.id?sb.from(t).update(o).eq('id',ed.id):sb.from(t).insert(o);const{error}=await q;if(error)setMsg(error.message);else{setEd(null);setMsg('');load()}}
const del=async(r:any)=>{if(!confirm('Delete this item permanently?'))return;const{error}=await sb.from(t).delete().eq('id',r.id);error?setMsg(error.message):load()}
return <div className="space-y-3"><div className="flex items-center justify-between"><h2 className="text-xl font-semibold">{c.label}</h2>{admin&&<button className="btn" onClick={()=>setEd({})}><Plus size={16}/>Add</button>}</div>
{(err||msg)&&<p className="text-red-500 text-sm">{err||msg}</p>}
{ed&&<form onSubmit={save} className="card grid sm:grid-cols-2 gap-3">{c.f.map(([k,l,ty,opts]:any)=><label key={k} className={'text-sm '+(ty==='textarea'?'sm:col-span-2':'')}>{l}
{ty==='select'?<select name={k} className="inp" defaultValue={ed[k]??(k==='day'?0:opts[0])}>{opts.map((o:any,i:number)=><option key={o} value={k==='day'?i:o}>{o}</option>)}</select>
:ty==='textarea'?<textarea name={k} className="inp" rows={3} defaultValue={ed[k]??''}/>
:ty==='checkbox'?<input type="checkbox" name={k} defaultChecked={!!ed[k]} className="ml-2"/>
:<input name={k} type={ty} className="inp" required={['title','subject'].includes(k)&&!(t==='exams'&&k==='subject')} defaultValue={ty==='datetime-local'?toLocalInput(ed[k]):(ed[k]??'')}/>}</label>)}
<div className="sm:col-span-2 flex gap-2"><button className="btn">Save</button><button type="button" className="inp !w-auto" onClick={()=>setEd(null)}>Cancel</button></div></form>}
{!rows.length&&<p className="opacity-60 text-sm">Nothing published yet.</p>}
{(t==='classes'?DAYS.map((d,i)=>[d,rows.filter(r=>r.day===i)]):[['',rows]]).map(([d,rs]:any)=>rs.length>0&&<div key={d}>{d&&<h3 className="text-sm font-semibold opacity-70 mb-1 mt-2">{d}</h3>}
<div className="grid gap-2">{rs.map((r:any)=><div key={r.id} className="card flex items-start justify-between gap-2"><div className="min-w-0"><div className="font-medium">{r[c.f[0][0]]}{t==='tasks'&&r.done&&' ✓'}</div>
<div className="text-xs opacity-70">{c.f.slice(1,5).map(([k]:any)=>fmt(k==='start_time'||k==='end_time'?'time':k,r[k])).filter(Boolean).join(' · ')}</div>{t==='notes'&&r.body&&<p className="text-sm mt-1 whitespace-pre-wrap">{r.body}</p>}{r.file_url&&<a className="text-violet-500 text-sm underline" href={r.file_url} target="_blank">Open file</a>}</div>
{admin&&<div className="flex gap-1"><button onClick={()=>setEd(r)} aria-label="Edit"><Pencil size={16}/></button><button onClick={()=>del(r)} aria-label="Delete" className="text-red-500"><Trash2 size={16}/></button></div>}</div>)}</div></div>)}</div>}

function Dashboard({settings}:any){const ex=useTable('exams').rows,cl=useTable('classes').rows,ro=useTable('routines').rows,ta=useTable('tasks').rows,no=useTable('notes').rows
const dh=new Date(Date.now()+6*36e5),di=(dh.getUTCDay()+1)%7,next=ex.find(e=>new Date(e.exam_at).getTime()>Date.now()),done=ta.filter(x=>x.done).length,pct=ta.length?Math.round(done/ta.length*100):0
const notified=useRef(new Set<string>());const[perm,setPerm]=useState('Notification' in window?Notification.permission:'unsupported')
useEffect(()=>{const i=setInterval(()=>{if(perm!=='granted'||!next)return;const m=new Date(next.exam_at).getTime()-Date.now();if(m<864e5&&!notified.current.has(next.id)){notified.current.add(next.id);new Notification('Exam within 24h: '+next.title)}},30000);return()=>clearInterval(i)},[perm,next])
return <div className="space-y-4"><div><h1 className="text-2xl font-bold">Welcome to {settings?.app_name||'My Study Planner'}</h1><p className="text-sm opacity-70">{new Date().toLocaleDateString('en-GB',{timeZone:TZ,weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div>
<div className="card"><div className="flex justify-between items-center"><b>{next?'Next exam: '+next.title:'No upcoming exam'}</b>{perm==='default'&&<button className="btn" onClick={async()=>setPerm(await Notification.requestPermission())}><Bell size={14}/>Reminders</button>}{perm==='unsupported'&&<span className="text-xs opacity-60">Notifications unsupported here</span>}</div>
{next&&<><p className="text-xs opacity-70">{[next.subject,fmt('exam_at',next.exam_at),next.location].filter(Boolean).join(' · ')}</p><Countdown exam={next}/></>}</div>
<div className="grid md:grid-cols-2 gap-4"><div className="card"><b>Today's classes ({DAYS[di]})</b>{cl.filter(x=>x.day===di).map(x=><p key={x.id} className="text-sm mt-1">{x.start_time?.slice(0,5)}–{x.end_time?.slice(0,5)} · {x.subject}{x.room&&' · '+x.room}</p>)}</div>
<div className="card"><b>Today's study schedule</b><div className="border-l-2 border-violet-500 ml-2 pl-3 mt-2 space-y-1">{ro.map(x=><p key={x.id} className="text-sm">{x.start_time?.slice(0,5)} {x.title}</p>)}</div></div>
<div className="card"><b>Study progress</b><div className="h-3 rounded-full bg-slate-300/40 mt-2"><div className="h-3 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{width:pct+'%'}}/></div><p className="text-sm mt-1">{done} completed · {ta.length-done} pending ({pct}%)</p>{ta.filter(x=>!x.done).slice(0,4).map(x=><p key={x.id} className="text-sm">• {x.title}</p>)}</div>
<div className="card"><b>Announcements</b>{no.filter(x=>x.kind==='announcement').reverse().slice(0,4).map(x=><p key={x.id} className="text-sm mt-1">📢 {x.title}</p>)}</div></div></div>}

function Admin({settings}:any){const[s,setS]=useState<any>(null),[ok,setOk]=useState<boolean|null>(null),[tab,setTab]=useState('exams'),[err,setErr]=useState('')
useEffect(()=>{if(!configured)return;sb.auth.getSession().then(({data}:any)=>setS(data.session));const{data}=sb.auth.onAuthStateChange((_:any,x:any)=>setS(x));return()=>data.subscription.unsubscribe()},[])
useEffect(()=>{if(!s){setOk(null);return}sb.from('admins').select('user_id').maybeSingle().then(({data}:any)=>setOk(!!data))},[s])
const login=async(e:any)=>{e.preventDefault();const f=new FormData(e.target);const{error}=await sb.auth.signInWithPassword({email:f.get('e'),password:f.get('p')});setErr(error?.message||'')}
const logo=async(e:any)=>{const f=e.target.files[0];if(!f)return;const p='logo-'+Date.now();const{error}=await sb.storage.from('assets').upload(p,f);if(error)return setErr(error.message);await sb.from('settings').update({logo_url:sb.storage.from('assets').getPublicUrl(p).data.publicUrl}).eq('id',1)}
const name=async(e:any)=>{e.preventDefault();const{error}=await sb.from('settings').update({app_name:new FormData(e.target).get('n')}).eq('id',1);setErr(error?.message||'Saved')}
if(!s)return <form onSubmit={login} className="card max-w-sm mx-auto space-y-3"><h2 className="font-semibold">Admin login</h2><input name="e" type="email" className="inp" placeholder="Email" required/><input name="p" type="password" className="inp" placeholder="Password" required/><button className="btn">Sign in</button>{err&&<p className="text-red-500 text-sm">{err}</p>}</form>
if(ok===null)return <p>Checking access…</p>
if(!ok)return <div className="card">This account is not an administrator. <button className="underline" onClick={()=>sb.auth.signOut()}>Sign out</button></div>
return <div className="space-y-4"><div className="flex flex-wrap gap-2">{[...Object.keys(T).filter(k=>k!=='settings'),'settings'].map(k=><button key={k} onClick={()=>setTab(k)} className={'rounded-xl px-3 py-1 text-sm border '+(tab===k?'bg-violet-600 text-white':'')}>{T[k].label||'Branding & settings'}</button>)}<button className="ml-auto text-sm underline" onClick={()=>sb.auth.signOut()}>Sign out</button></div>
{tab==='settings'?<div className="card space-y-3"><form onSubmit={name} className="flex gap-2"><input name="n" className="inp" defaultValue={settings?.app_name}/><button className="btn">Save name</button></form><label className="text-sm block">Change application logo<input type="file" accept="image/*" className="inp mt-1" onChange={logo}/></label>{err&&<p className="text-sm">{err}</p>}</div>:<Crud key={tab} t={tab} admin/>}</div>}

export default function App(){const[tab,setTab]=useState('home'),[dark,setDark]=useState(true),{rows}=useTable('settings'),st=rows[0]
useEffect(()=>{document.documentElement.classList.toggle('dark',dark)},[dark]);useEffect(()=>{if(st?.app_name)document.title=st.app_name},[st])
const nav:any[]=[['home','Home',Home],['exams','Exams',CalendarClock],['classes','Classes',GraduationCap],['routines','Routine',Clock],['tasks','Tasks',ListChecks],['notes','Notes',FileText],['admin','Admin',Shield]]
const logo=st?.logo_url||'/icon.svg'
return <div className="min-h-screen md:flex"><aside className="hidden md:flex flex-col gap-1 w-56 p-4 border-r border-white/10 sticky top-0 h-screen"><div className="flex items-center gap-2 mb-4"><img src={logo} className="w-9 h-9 rounded-xl object-cover"/><b>{st?.app_name||'My Study Planner'}</b></div>
{nav.map(([k,l,I])=><button key={k} onClick={()=>setTab(k)} className={'flex items-center gap-2 rounded-xl px-3 py-2 text-sm '+(tab===k?'bg-violet-600 text-white':'hover:bg-white/10')}><I size={16}/>{l}</button>)}
<button className="mt-auto flex gap-2 text-sm px-3" onClick={()=>setDark(!dark)}>{dark?<Sun size={16}/>:<Moon size={16}/>}Theme</button></aside>
<main className="flex-1 p-4 pb-24 md:pb-4 max-w-4xl w-full mx-auto"><div className="md:hidden flex items-center justify-between mb-3"><span className="flex items-center gap-2 font-semibold"><img src={logo} className="w-8 h-8 rounded-lg object-cover"/>{st?.app_name||'My Study Planner'}</span><button onClick={()=>setDark(!dark)}>{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div>
{!configured&&<div className="card mb-4 border-amber-500 text-sm">Supabase isn't configured. Copy <code>.env.example</code> to <code>.env</code> and add your project URL and anon key. Cloud data and admin login are disabled until then.</div>}
{tab==='home'?<Dashboard settings={st}/>:tab==='admin'?<Admin settings={st}/>:<Crud key={tab} t={tab}/>}</main>
<nav className="md:hidden fixed bottom-0 inset-x-0 flex justify-around py-2 bg-[#0b1026]/90 backdrop-blur text-white border-t border-white/10" style={{paddingBottom:'max(8px,env(safe-area-inset-bottom))'}}>{nav.map(([k,l,I])=><button key={k} onClick={()=>setTab(k)} className={'flex flex-col items-center text-[10px] '+(tab===k?'text-violet-400':'opacity-70')}><I size={20}/>{l}</button>)}</nav></div>}
