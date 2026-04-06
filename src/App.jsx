import { useState, useRef, useMemo } from "react";

// ── Constants ──
const P = [
  { name:"Lavanda",hex:"#C3B1E1",light:"#EDE7F6" },{ name:"Menta",hex:"#98D8C8",light:"#E0F2EF" },
  { name:"Melocotón",hex:"#FFDAB9",light:"#FFF3E8" },{ name:"Rosa",hex:"#F4A9C0",light:"#FDE8EF" },
  { name:"Cielo",hex:"#A7C7E7",light:"#E3EFF8" },{ name:"Limón",hex:"#F0E68C",light:"#FAF8E8" },
  { name:"Coral",hex:"#FF8A80",light:"#FFE8E5" },{ name:"Turquesa",hex:"#80CBC4",light:"#E0F2F1" },
];
const U = [
  { name:"Rojo",hex:"#E53935" },{ name:"Naranja",hex:"#FF6D00" },
  { name:"Magenta",hex:"#D81B60" },{ name:"Violeta",hex:"#8E24AA" },
];
const ALL_C = [...P,...U];
const cIdx = c => { if(!c) return 999; const i=ALL_C.findIndex(a=>a.hex===c.hex); return i===-1?998:i; };
const LT = [
  {id:"todo",label:"Tareas",emoji:"📋"},{id:"shopping",label:"Compra",emoji:"🛒"},
  {id:"meetings",label:"Reuniones",emoji:"📅"},{id:"classes",label:"Clases",emoji:"🎓"},
];
const SM = [
  {id:"manual",label:"Manual",icon:"✋"},{id:"starred",label:"Destacados",icon:"⭐"},
  {id:"alpha_asc",label:"A → Z",icon:"🔤"},{id:"alpha_desc",label:"Z → A",icon:"🔠"},
  {id:"color",label:"Por color",icon:"🎨"},
];
const WD = ["Lunes","Martes","Miércoles","Jueves","Viernes"];
const WDS = ["L","M","X","J","V","S","D"];
const CC = [
  {name:"Azul",hex:"#5C6BC0",light:"#E8EAF6"},{name:"Verde",hex:"#43A047",light:"#E8F5E9"},
  {name:"Naranja",hex:"#FB8C00",light:"#FFF3E0"},{name:"Rojo",hex:"#E53935",light:"#FFEBEE"},
  {name:"Morado",hex:"#8E24AA",light:"#F3E5F5"},{name:"Turquesa",hex:"#00897B",light:"#E0F2F1"},
  {name:"Rosa",hex:"#D81B60",light:"#FCE4EC"},{name:"Marrón",hex:"#6D4C41",light:"#EFEBE9"},
];
const MN = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const gid = () => Date.now() + Math.random();
const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };

function sortItems(items, mode) {
  const pend = items.filter(i => !i.done), done = items.filter(i => i.done);
  const star = (a,b) => (a.starred===b.starred?0:a.starred?-1:1);
  let s;
  switch(mode) {
    case "starred": s=[...pend].sort((a,b)=>star(a,b)||(a.order||0)-(b.order||0)); break;
    case "alpha_asc": s=[...pend].sort((a,b)=>star(a,b)||a.text.localeCompare(b.text,"es")); break;
    case "alpha_desc": s=[...pend].sort((a,b)=>star(a,b)||b.text.localeCompare(a.text,"es")); break;
    case "color": s=[...pend].sort((a,b)=>cIdx(a.color)-cIdx(b.color)||star(a,b)||(a.order||0)-(b.order||0)); break;
    default: s=[...pend].sort((a,b)=>(a.order||0)-(b.order||0));
  }
  return {pending:s,done};
}

// ── Helper: expand recurring classes ──
function expandSchedule(schedule) {
  const td = new Date(today());
  return (schedule||[]).map(c => ({ ...c, isPast: c.endDate ? new Date(c.endDate) < td : false }));
}

const INIT = [
  { id:1, name:"Tareas departamento", type:"todo", color:P[0], shared:[{name:"María G."}], sortMode:"manual",
    items:[
      {id:1,text:"Revisar actas del consejo",done:false,urgent:false,starred:true,color:null,order:0,photo:null},
      {id:2,text:"Preparar material Aula Abierta",done:false,urgent:true,starred:true,color:U[0],order:1,photo:null},
      {id:3,text:"Enviar informe difracción rayos X",done:true,urgent:false,starred:false,color:null,order:2,photo:null},
      {id:4,text:"Actualizar guía docente Inorgánica II",done:false,urgent:false,starred:false,color:P[1],order:3,photo:null},
    ],
  },
  { id:2, name:"Compra semanal", type:"shopping", color:P[1], shared:[], sortMode:"manual",
    items:[
      {id:1,text:"Aceite de oliva virgen extra",done:false,urgent:false,starred:true,color:P[1],order:0,price:"5.49",qty:"1",photo:null},
      {id:2,text:"Leche semidesnatada",done:false,urgent:false,starred:false,color:P[1],order:1,price:"4.20",qty:"6",photo:null},
      {id:3,text:"Detergente",done:false,urgent:false,starred:false,color:P[4],order:2,price:"3.15",qty:"1",photo:null},
      {id:4,text:"Pan de molde integral",done:true,urgent:false,starred:false,color:P[5],order:3,price:"1.09",qty:"1",photo:null},
      {id:5,text:"Fruta variada",done:false,urgent:false,starred:true,color:P[1],order:4,price:"6.00",qty:"1 kg",photo:null},
    ],
    history:[
      {id:100,date:"2026-02-15",total:42.30,items:[{text:"Aceite oliva",price:5.49,qty:1},{text:"Leche x6",price:4.20,qty:1},{text:"Verduras",price:8.50,qty:1},{text:"Carne",price:12.90,qty:1},{text:"Pan",price:1.09,qty:2},{text:"Detergente",price:3.15,qty:1},{text:"Fruta",price:6.97,qty:1}]},
      {id:101,date:"2026-02-22",total:38.75,items:[{text:"Leche x6",price:4.20,qty:1},{text:"Cereales",price:2.80,qty:2},{text:"Pollo",price:9.50,qty:1},{text:"Aceite oliva",price:5.49,qty:1},{text:"Yogures",price:3.20,qty:1},{text:"Fruta",price:7.36,qty:1},{text:"Pan",price:1.09,qty:1},{text:"Jabón",price:3.11,qty:1}]},
      {id:102,date:"2026-03-01",total:51.20,items:[{text:"Aceite oliva",price:5.49,qty:1},{text:"Leche x6",price:4.20,qty:1},{text:"Carne picada",price:8.90,qty:1},{text:"Verdura",price:7.20,qty:1},{text:"Pescado",price:14.50,qty:1},{text:"Pan",price:1.09,qty:1},{text:"Limpieza",price:4.30,qty:1},{text:"Fruta",price:5.52,qty:1}]},
      {id:103,date:"2026-03-08",total:35.60,items:[{text:"Leche x6",price:4.20,qty:1},{text:"Fruta",price:6.50,qty:1},{text:"Pan",price:1.09,qty:2},{text:"Pollo",price:8.20,qty:1},{text:"Cereales",price:2.80,qty:1},{text:"Aceite oliva",price:5.49,qty:1},{text:"Yogures",price:3.20,qty:1},{text:"Gel ducha",price:4.12,qty:1}]},
    ],
  },
  { id:3, name:"Reuniones marzo", type:"meetings", color:P[4], shared:[{name:"Carlos R."}], sortMode:"manual",
    items:[
      {id:1,text:"Tutoría estudiantes TFG",done:false,urgent:false,starred:true,color:P[4],date:"2026-03-27",time:"10:00",meetLink:"",order:0,photo:null},
      {id:2,text:"Consejo de departamento",done:false,urgent:true,starred:true,color:U[0],date:"2026-03-28",time:"12:00",meetLink:"https://meet.google.com/abc-defg-hij",order:1,photo:null},
      {id:3,text:"Seminario de investigación",done:false,urgent:false,starred:false,color:P[0],date:"2026-03-30",time:"16:00",meetLink:"",order:2,photo:null},
    ],
  },
  { id:4, name:"Horario 2º cuatrimestre", type:"classes", color:P[5], shared:[], sortMode:"manual",
    schedule:[
      {id:1,subject:"Química Inorgánica II",day:"Lunes",time:"09:00",endTime:"11:00",room:"Aula B3",classColor:CC[0],startDate:"2026-02-09",endDate:"2026-05-29"},
      {id:2,subject:"Radioquímica",day:"Lunes",time:"12:00",endTime:"13:00",room:"Lab 2.1",classColor:CC[1],startDate:"2026-02-09",endDate:"2026-05-29"},
      {id:3,subject:"Química Inorgánica II",day:"Martes",time:"09:00",endTime:"10:00",room:"Aula B3",classColor:CC[0],startDate:"2026-02-09",endDate:"2026-05-29"},
      {id:4,subject:"Aula Abierta +55",day:"Miércoles",time:"10:00",endTime:"12:00",room:"Salón Actos",classColor:CC[2],startDate:"2026-02-09",endDate:"2026-05-29"},
      {id:5,subject:"Radioquímica",day:"Miércoles",time:"16:00",endTime:"18:00",room:"Lab 2.1",classColor:CC[1],startDate:"2026-02-09",endDate:"2026-05-29"},
      {id:6,subject:"Química Inorgánica II",day:"Jueves",time:"09:00",endTime:"11:00",room:"Aula B3",classColor:CC[0],startDate:"2026-02-09",endDate:"2026-05-29"},
      {id:7,subject:"Tutoría",day:"Viernes",time:"10:00",endTime:"13:00",room:"Despacho A-213",classColor:CC[4],startDate:"2026-02-09",endDate:"2026-06-30"},
    ],
    items:[
      {id:10,text:"Preparar examen parcial Inorgánica",done:false,urgent:true,starred:true,color:U[0],order:0,photo:null},
      {id:11,text:"Corregir prácticas de laboratorio",done:false,urgent:false,starred:false,color:null,order:1,photo:null},
    ],
  },
];

// ── Tiny components ──
const Av = ({name,size=28}) => {
  const i=name.split(" ").map(n=>n[0]).join("").slice(0,2);
  const c=["#C3B1E1","#98D8C8","#F4A9C0","#A7C7E7","#FFDAB9"];
  return <div style={{width:size,height:size,borderRadius:"50%",backgroundColor:c[name.length%c.length],display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.38,fontWeight:700,color:"#444",border:"2px solid white",boxShadow:"0 1px 3px rgba(0,0,0,0.1)"}}>{i}</div>;
};

const CP = ({colors,selected,onSelect,label}) => (
  <div style={{marginBottom:6}}>
    {label&&<div style={{fontSize:10,color:"#8a8a9a",marginBottom:3,fontWeight:600,textTransform:"uppercase",letterSpacing:.8}}>{label}</div>}
    <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
      {colors.map(c=><button key={c.hex} onClick={()=>onSelect(c)} title={c.name} style={{width:22,height:22,borderRadius:"50%",border:selected?.hex===c.hex?"2.5px solid #333":"2px solid #e0e0e0",backgroundColor:c.hex,cursor:"pointer",transform:selected?.hex===c.hex?"scale(1.15)":"scale(1)",boxShadow:selected?.hex===c.hex?`0 0 0 3px ${c.hex}40`:"none",padding:0,transition:"all .15s"}} />)}
    </div>
  </div>
);

const PB = ({photo,onPhoto,size=22}) => {
  const fr=useRef();
  return <>
    <input ref={fr} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=ev=>onPhoto(ev.target.result);r.readAsDataURL(f);}} />
    <button onClick={()=>fr.current?.click()} style={{width:size,height:size,borderRadius:5,border:photo?"2px solid #4CAF50":"none",backgroundColor:photo?"#E8F5E9":"transparent",cursor:"pointer",fontSize:size*.48,display:"flex",alignItems:"center",justifyContent:"center",padding:0,opacity:photo?1:.3,transition:"opacity .15s"}} onMouseEnter={e=>{if(!photo)e.currentTarget.style.opacity=.8}} onMouseLeave={e=>{if(!photo)e.currentTarget.style.opacity=.3}}>📷</button>
  </>;
};

// ── Ticket Scanner with AI ──
function TicketScanner({listColor, onAddItems, onClose}) {
  const [status,setStatus]=useState("idle"); // idle, loading, done, error
  const [img,setImg]=useState(null);
  const [result,setResult]=useState([]);
  const fr=useRef();

  const handleFile = (e) => {
    const f=e.target.files?.[0]; if(!f)return;
    const reader=new FileReader();
    reader.onload=(ev)=>{setImg(ev.target.result);analyzeTicket(ev.target.result,f.type);};
    reader.readAsDataURL(f);
  };

  const analyzeTicket = async (base64Full, mediaType) => {
    setStatus("loading");
    try {
      const base64Data = base64Full.split(",")[1];
      const mt = mediaType && mediaType.startsWith("image/") ? mediaType : "image/jpeg";
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          messages:[{role:"user",content:[
            {type:"image",source:{type:"base64",media_type:mt,data:base64Data}},
            {type:"text",text:`Analiza este ticket de compra. Devuelve SOLO un JSON array sin markdown ni backticks con los productos encontrados. Cada producto: {"text":"nombre producto","price":"precio con punto decimal","qty":"cantidad o peso"}. Si no puedes leer algún dato, pon "". Solo el JSON array, nada más.`}
          ]}],
        })
      });
      const data = await resp.json();
      const txt = data.content?.map(c=>c.text||"").join("")||"";
      const clean = txt.replace(/```json|```/g,"").trim();
      const parsed = JSON.parse(clean);
      setResult(Array.isArray(parsed)?parsed:[]);
      setStatus("done");
    } catch(err) {
      console.error(err);
      setStatus("error");
    }
  };

  const addAll = () => {
    onAddItems(result.map(r=>({
      id:gid(), text:r.text||"Producto", done:false, urgent:false, starred:false,
      color:null, order:0, price:r.price||"", qty:r.qty||"", photo:null,
    })));
    onClose();
  };

  return (
    <div style={{position:"fixed",top:0,left:0,right:0,bottom:0,backgroundColor:"rgba(0,0,0,0.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(4px)"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"white",borderRadius:20,padding:22,width:"92%",maxWidth:400,boxShadow:"0 20px 60px rgba(0,0,0,0.2)",maxHeight:"85vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <h3 style={{margin:0,fontSize:16,color:"#333"}}>📸 Escanear ticket</h3>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:16,cursor:"pointer",color:"#aaa"}}>✕</button>
        </div>

        {status==="idle" && <>
          <input ref={fr} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={handleFile} />
          <button onClick={()=>fr.current?.click()} style={{width:"100%",padding:"24px 16px",borderRadius:14,border:`2px dashed ${listColor.hex}60`,backgroundColor:listColor.light,cursor:"pointer",textAlign:"center"}}>
            <div style={{fontSize:32,marginBottom:6}}>📷</div>
            <div style={{fontSize:13,fontWeight:600,color:listColor.hex}}>Fotografiar o subir ticket</div>
            <div style={{fontSize:11,color:"#999",marginTop:3}}>La IA extraerá los productos automáticamente</div>
          </button>
        </>}

        {status==="loading" && <div style={{textAlign:"center",padding:"30px 10px"}}>
          {img && <img src={img} alt="" style={{width:"100%",maxHeight:150,objectFit:"contain",borderRadius:10,marginBottom:12,opacity:.6}} />}
          <div style={{fontSize:14,fontWeight:600,color:listColor.hex}}>Analizando ticket...</div>
          <div style={{fontSize:11,color:"#999",marginTop:4}}>La IA está leyendo los productos</div>
          <div style={{marginTop:12,width:40,height:40,border:`3px solid ${listColor.light}`,borderTopColor:listColor.hex,borderRadius:"50%",animation:"spin 1s linear infinite",margin:"12px auto"}} />
        </div>}

        {status==="done" && <>
          {img && <img src={img} alt="" style={{width:"100%",maxHeight:100,objectFit:"contain",borderRadius:8,marginBottom:10}} />}
          <div style={{fontSize:11,fontWeight:700,color:"#999",marginBottom:6,textTransform:"uppercase",letterSpacing:.8}}>Productos encontrados ({result.length})</div>
          <div style={{maxHeight:220,overflowY:"auto",marginBottom:12}}>
            {result.map((r,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"6px 8px",borderRadius:8,backgroundColor:"#f8f8f8",marginBottom:3,fontSize:12}}>
                <div style={{flex:1,fontWeight:500,color:"#444"}}>{r.text}</div>
                {r.qty && <span style={{fontSize:10,color:"#888"}}>×{r.qty}</span>}
                {r.price && <span style={{fontSize:11,fontWeight:700,color:"#43A047"}}>{r.price}€</span>}
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>{setStatus("idle");setImg(null);setResult([]);}} style={{flex:1,padding:9,borderRadius:10,border:"1.5px solid #e0e0e0",backgroundColor:"white",cursor:"pointer",fontSize:12,fontWeight:600,color:"#777"}}>Repetir</button>
            <button onClick={addAll} style={{flex:1,padding:9,borderRadius:10,border:"none",backgroundColor:listColor.hex,color:"white",cursor:"pointer",fontSize:12,fontWeight:700,boxShadow:`0 2px 8px ${listColor.hex}50`}}>Añadir {result.length} productos</button>
          </div>
        </>}

        {status==="error" && <div style={{textAlign:"center",padding:"20px"}}>
          <div style={{fontSize:28,marginBottom:8}}>⚠️</div>
          <div style={{fontSize:13,color:"#888"}}>No se pudo analizar. Inténtalo con otra foto.</div>
          <button onClick={()=>{setStatus("idle");setImg(null);}} style={{marginTop:12,padding:"8px 20px",borderRadius:8,border:"none",backgroundColor:listColor.hex,color:"white",cursor:"pointer",fontSize:12,fontWeight:600}}>Reintentar</button>
        </div>}
      </div>
    </div>
  );
}

// ── Shopping History ──
function HistoryView({history,listColor,onClose}) {
  const total = history.reduce((s,h)=>s+h.total,0);
  const avg = history.length ? (total/history.length).toFixed(2) : "0.00";
  const max = Math.max(...history.map(h=>h.total),1);
  return (
    <div style={{position:"fixed",top:0,left:0,right:0,bottom:0,backgroundColor:"rgba(0,0,0,0.4)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(4px)"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"white",borderRadius:20,padding:22,width:"92%",maxWidth:400,boxShadow:"0 20px 60px rgba(0,0,0,0.2)",maxHeight:"85vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <h3 style={{margin:0,fontSize:16,color:"#333"}}>📊 Historial de compras</h3>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:16,cursor:"pointer",color:"#aaa"}}>✕</button>
        </div>
        <div style={{display:"flex",gap:10,marginBottom:16}}>
          <div style={{flex:1,backgroundColor:listColor.light,borderRadius:12,padding:"10px 12px",textAlign:"center"}}>
            <div style={{fontSize:10,color:"#888",fontWeight:600}}>TOTAL</div>
            <div style={{fontSize:18,fontWeight:800,color:listColor.hex}}>{total.toFixed(2)}€</div>
          </div>
          <div style={{flex:1,backgroundColor:"#f8f8f8",borderRadius:12,padding:"10px 12px",textAlign:"center"}}>
            <div style={{fontSize:10,color:"#888",fontWeight:600}}>MEDIA</div>
            <div style={{fontSize:18,fontWeight:800,color:"#555"}}>{avg}€</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"flex-end",gap:6,height:80,marginBottom:14,padding:"0 4px"}}>
          {history.map((h,i)=>(
            <div key={h.id} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
              <div style={{fontSize:9,fontWeight:700,color:"#888"}}>{h.total.toFixed(0)}€</div>
              <div style={{width:"100%",height:`${(h.total/max)*55}px`,backgroundColor:listColor.hex,borderRadius:"4px 4px 0 0",minHeight:4,transition:"height .3s"}} />
              <div style={{fontSize:8,color:"#aaa"}}>{new Date(h.date).toLocaleDateString("es-ES",{day:"numeric",month:"short"})}</div>
            </div>
          ))}
        </div>
        {history.slice().reverse().map(h=>(
          <div key={h.id} style={{marginBottom:10,padding:"10px 12px",borderRadius:10,backgroundColor:"#fafafa",border:"1px solid #f0f0f0"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
              <span style={{fontSize:12,fontWeight:700,color:"#444"}}>{new Date(h.date).toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})}</span>
              <span style={{fontSize:13,fontWeight:800,color:listColor.hex}}>{h.total.toFixed(2)}€</span>
            </div>
            {h.items.map((it,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#777",padding:"1px 0"}}>
                <span>{it.text}{it.qty>1?` ×${it.qty}`:""}</span>
                <span style={{fontWeight:600}}>{it.price.toFixed(2)}€</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Calendar Day Detail ──
function DayDetail({day,month,year,items,schedule,listColor,allLists,onClose}) {
  const wd = (new Date(year,month,day).getDay()+6)%7;
  const dayName = ["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"][wd];
  const dm = {"Lunes":0,"Martes":1,"Miércoles":2,"Jueves":3,"Viernes":4};
  // Classes for this weekday from all class lists
  const allCls = allLists.filter(l=>l.type==="classes"&&l.schedule).flatMap(l=>l.schedule.filter(c=>dm[c.day]===wd));
  // Events for this specific date from all lists
  const dateStr = `${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
  const allEvs = allLists.filter(l=>l.type==="meetings").flatMap(l=>(l.items||[]).filter(i=>i.date===dateStr));

  return (
    <div style={{position:"fixed",top:0,left:0,right:0,bottom:0,backgroundColor:"rgba(0,0,0,0.35)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1100,backdropFilter:"blur(4px)"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"white",borderRadius:18,padding:20,width:"88%",maxWidth:360,boxShadow:"0 16px 48px rgba(0,0,0,0.15)",maxHeight:"70vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div>
            <div style={{fontSize:15,fontWeight:700,color:"#333"}}>{dayName}, {day}</div>
            <div style={{fontSize:11,color:"#999"}}>{MN[month]} {year}</div>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",fontSize:16,cursor:"pointer",color:"#aaa"}}>✕</button>
        </div>

        {allCls.length===0 && allEvs.length===0 && <div style={{textAlign:"center",padding:"16px",color:"#ccc",fontSize:13}}>Sin eventos este día</div>}

        {allCls.length>0 && <>
          <div style={{fontSize:10,fontWeight:700,color:"#999",marginBottom:4,textTransform:"uppercase",letterSpacing:.8}}>Clases</div>
          {allCls.sort((a,b)=>a.time.localeCompare(b.time)).map((c,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",borderRadius:8,backgroundColor:c.classColor.light,marginBottom:3,borderLeft:`3px solid ${c.classColor.hex}`}}>
              <div style={{fontSize:10,fontWeight:700,color:c.classColor.hex,minWidth:65}}>{c.time}-{c.endTime}</div>
              <div>
                <div style={{fontSize:12,fontWeight:600,color:"#444"}}>{c.subject}</div>
                <div style={{fontSize:9,color:"#999"}}>{c.room}</div>
              </div>
            </div>
          ))}
        </>}

        {allEvs.length>0 && <>
          <div style={{fontSize:10,fontWeight:700,color:"#999",marginBottom:4,marginTop:allCls.length?8:0,textTransform:"uppercase",letterSpacing:.8}}>Reuniones</div>
          {allEvs.sort((a,b)=>(a.time||"").localeCompare(b.time||"")).map((ev,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 8px",borderRadius:8,backgroundColor:ev.color?.light||"#f5f5f5",marginBottom:3,borderLeft:`3px solid ${ev.color?.hex||"#999"}`}}>
              {ev.time && <div style={{fontSize:10,fontWeight:700,color:ev.color?.hex||"#888",minWidth:35}}>{ev.time}</div>}
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:ev.urgent?700:500,color:"#444"}}>{ev.urgent?"⚡":""}{ev.text}</div>
                {ev.meetLink && <a href={ev.meetLink} target="_blank" rel="noreferrer" style={{fontSize:9,color:"#1a73e8",textDecoration:"none",display:"flex",alignItems:"center",gap:3,marginTop:2}} onClick={e=>e.stopPropagation()}>🔗 Google Meet</a>}
              </div>
            </div>
          ))}
        </>}
      </div>
    </div>
  );
}

// ── Calendar ──
function CalView({items,listColor,schedule,allLists}) {
  const td=new Date(); const [vm,setVm]=useState(td.getMonth()); const [vy,setVy]=useState(td.getFullYear());
  const [detailDay,setDetailDay]=useState(null);
  const dim=new Date(vy,vm+1,0).getDate(); const fd=(new Date(vy,vm,1).getDay()+6)%7;
  const evByDay={}; (items||[]).forEach(it=>{if(it.date){const d=new Date(it.date);if(d.getMonth()===vm&&d.getFullYear()===vy){const day=d.getDate();if(!evByDay[day])evByDay[day]=[];evByDay[day].push(it);}}});
  const clsByWd={}; const dm={"Lunes":1,"Martes":2,"Miércoles":3,"Jueves":4,"Viernes":5};
  (schedule||[]).forEach(c=>{const w=dm[c.day];if(w!=null){if(!clsByWd[w])clsByWd[w]=[];clsByWd[w].push(c);}});
  // Also gather from all lists for dots
  const allMtg=allLists.filter(l=>l.type==="meetings").flatMap(l=>(l.items||[]).filter(i=>i.date));
  allMtg.forEach(it=>{const d=new Date(it.date);if(d.getMonth()===vm&&d.getFullYear()===vy){const day=d.getDate();if(!evByDay[day])evByDay[day]=[];if(!evByDay[day].find(e=>e.id===it.id))evByDay[day].push(it);}});

  const cells=[];
  for(let i=0;i<fd;i++)cells.push(<div key={`e${i}`}/>);
  for(let d=1;d<=dim;d++){
    const isT=d===td.getDate()&&vm===td.getMonth()&&vy===td.getFullYear();
    const ev=evByDay[d]||[]; const wd=(new Date(vy,vm,d).getDay()+6)%7; const dc=clsByWd[wd+1]||[];
    const has=ev.length>0||dc.length>0;
    cells.push(
      <div key={d} onClick={()=>has&&setDetailDay(d)} style={{textAlign:"center",borderRadius:6,padding:"3px 1px",backgroundColor:isT?listColor.hex+"30":has?listColor.light:"transparent",border:isT?`2px solid ${listColor.hex}`:"2px solid transparent",fontSize:11,fontWeight:isT?700:has?600:400,color:isT?listColor.hex:"#555",minHeight:28,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:has?"pointer":"default",transition:"background .15s"}}>
        {d}
        {(dc.length>0||ev.length>0)&&<div style={{display:"flex",gap:1,marginTop:1,flexWrap:"wrap",justifyContent:"center"}}>
          {dc.slice(0,3).map((c,i)=><div key={`c${i}`} style={{width:4,height:4,borderRadius:"50%",backgroundColor:c.classColor.hex}}/>)}
          {ev.slice(0,2).map((e,i)=><div key={`e${i}`} style={{width:4,height:4,borderRadius:"50%",backgroundColor:e.color?.hex||listColor.hex}}/>)}
        </div>}
      </div>
    );
  }
  return <>
    <div style={{background:"white",borderRadius:14,padding:12,boxShadow:"0 2px 10px rgba(0,0,0,0.05)",border:`1px solid ${listColor.hex}25`}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
        <button onClick={()=>{if(vm===0){setVm(11);setVy(vy-1);}else setVm(vm-1);}} style={{background:"none",border:"none",fontSize:15,cursor:"pointer",color:"#888",padding:"2px 6px"}}>‹</button>
        <div style={{fontWeight:700,fontSize:13,color:"#444"}}>{MN[vm]} {vy}</div>
        <button onClick={()=>{if(vm===11){setVm(0);setVy(vy+1);}else setVm(vm+1);}} style={{background:"none",border:"none",fontSize:15,cursor:"pointer",color:"#888",padding:"2px 6px"}}>›</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2,marginBottom:2}}>
        {WDS.map(d=><div key={d} style={{textAlign:"center",fontSize:9,fontWeight:700,color:"#aaa"}}>{d}</div>)}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>{cells}</div>
    </div>
    {detailDay&&<DayDetail day={detailDay} month={vm} year={vy} items={items} schedule={schedule} listColor={listColor} allLists={allLists} onClose={()=>setDetailDay(null)}/>}
  </>;
}

// ── Schedule View ──
function SchedView({schedule,listColor}) {
  const expanded = expandSchedule(schedule);
  return (
    <div style={{background:"white",borderRadius:14,padding:14,boxShadow:"0 2px 10px rgba(0,0,0,0.05)",border:`1px solid ${listColor.hex}25`}}>
      <div style={{fontSize:11,fontWeight:700,color:"#999",marginBottom:8,textTransform:"uppercase",letterSpacing:.8}}>Horario semanal</div>
      {WD.map(day=>{
        const cls=expanded.filter(c=>c.day===day).sort((a,b)=>a.time.localeCompare(b.time));
        if(!cls.length)return null;
        return <div key={day} style={{marginBottom:8}}>
          <div style={{fontSize:11,fontWeight:700,color:"#666",marginBottom:3}}>{day}</div>
          {cls.map(c=>(
            <div key={c.id} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:8,backgroundColor:c.isPast?"#f5f5f5":c.classColor.light,marginBottom:2,borderLeft:`3px solid ${c.isPast?"#ccc":c.classColor.hex}`,opacity:c.isPast?.5:1}}>
              <div style={{fontSize:10,fontWeight:700,color:c.isPast?"#aaa":c.classColor.hex,minWidth:68}}>{c.time}-{c.endTime}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:12,fontWeight:600,color:c.isPast?"#aaa":"#444",textDecoration:c.isPast?"line-through":"none"}}>{c.subject}</div>
                <div style={{fontSize:9,color:c.isPast?"#ccc":"#999"}}>{c.room} {c.startDate&&<span>· {c.startDate} → {c.endDate}</span>}</div>
              </div>
            </div>
          ))}
        </div>;
      })}
    </div>
  );
}

// ── Popovers ──
function ICP({item,onSet,onClose}) {
  return <div style={{position:"absolute",right:0,top:"100%",zIndex:100,background:"white",borderRadius:12,padding:10,boxShadow:"0 8px 28px rgba(0,0,0,0.15)",minWidth:180}} onClick={e=>e.stopPropagation()}>
    <div style={{fontSize:9,fontWeight:700,color:"#999",marginBottom:3,textTransform:"uppercase",letterSpacing:1}}>Normal</div>
    <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:6}}>
      {P.map(c=><button key={c.hex} onClick={()=>{onSet(c,false);onClose();}} style={{width:18,height:18,borderRadius:"50%",border:item.color?.hex===c.hex&&!item.urgent?"2.5px solid #333":"1.5px solid #ddd",backgroundColor:c.hex,cursor:"pointer",padding:0}}/>)}
    </div>
    <div style={{fontSize:9,fontWeight:700,color:"#999",marginBottom:3,textTransform:"uppercase",letterSpacing:1}}>Urgente</div>
    <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:4}}>
      {U.map(c=><button key={c.hex} onClick={()=>{onSet(c,true);onClose();}} style={{width:18,height:18,borderRadius:"50%",border:item.color?.hex===c.hex&&item.urgent?"2.5px solid #333":"1.5px solid #ddd",backgroundColor:c.hex,cursor:"pointer",padding:0}}/>)}
    </div>
    {item.color&&<button onClick={()=>{onSet(null,false);onClose();}} style={{width:"100%",padding:3,borderRadius:4,border:"1px dashed #ddd",background:"none",fontSize:9,color:"#aaa",cursor:"pointer"}}>Quitar</button>}
  </div>;
}

function SSel({current,lc,onChange,onClose}) {
  return <div style={{position:"absolute",right:0,top:"100%",zIndex:200,background:"white",borderRadius:12,padding:6,boxShadow:"0 8px 28px rgba(0,0,0,0.15)",minWidth:155,marginTop:4}} onClick={e=>e.stopPropagation()}>
    {SM.map(m=>(
      <button key={m.id} onClick={()=>{onChange(m.id);onClose();}} style={{display:"flex",alignItems:"center",gap:6,width:"100%",padding:"6px 7px",borderRadius:6,border:"none",backgroundColor:current===m.id?lc.light:"transparent",cursor:"pointer",textAlign:"left"}}>
        <span style={{fontSize:13}}>{m.icon}</span>
        <span style={{fontSize:11,fontWeight:current===m.id?700:500,color:current===m.id?lc.hex:"#555"}}>{m.label}</span>
        {current===m.id&&<span style={{marginLeft:"auto",color:lc.hex,fontWeight:700,fontSize:12}}>✓</span>}
      </button>
    ))}
    <div style={{fontSize:8,color:"#bbb",padding:"3px 7px",fontStyle:"italic"}}>⭐ siempre primero · 🎨 color→⭐→manual</div>
  </div>;
}

// ── Modals: Share, NewList, AddClass ──
function ShareM({list,onClose,onShare}) {
  const [email,setEmail]=useState(""); const [copied,setCopied]=useState(false);
  return <div style={{position:"fixed",top:0,left:0,right:0,bottom:0,backgroundColor:"rgba(0,0,0,0.35)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(4px)"}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{background:"white",borderRadius:18,padding:22,width:"90%",maxWidth:370,boxShadow:"0 20px 50px rgba(0,0,0,0.15)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <h3 style={{margin:0,fontSize:16,color:"#333"}}>Compartir</h3>
        <button onClick={onClose} style={{background:"none",border:"none",fontSize:16,cursor:"pointer",color:"#aaa"}}>✕</button>
      </div>
      {list.shared.length>0&&<div style={{marginBottom:12}}>{list.shared.map((p,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"4px 0"}}><Av name={p.name} size={28}/><span style={{fontSize:12,color:"#444",fontWeight:500}}>{p.name}</span></div>)}</div>}
      <div style={{display:"flex",gap:6,marginBottom:10}}>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Nombre o email..." onKeyDown={e=>{if(e.key==="Enter"&&email.trim()){onShare(email.trim());setEmail("");}}} style={{flex:1,padding:"8px 11px",borderRadius:9,border:"1.5px solid #e0e0e0",fontSize:12,outline:"none"}} onFocus={e=>e.target.style.borderColor=list.color.hex} onBlur={e=>e.target.style.borderColor="#e0e0e0"}/>
        <button onClick={()=>{if(email.trim()){onShare(email.trim());setEmail("");}}} style={{padding:"8px 14px",borderRadius:9,border:"none",backgroundColor:list.color.hex,color:"white",fontWeight:700,cursor:"pointer",fontSize:11}}>Invitar</button>
      </div>
      <button onClick={()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);}} style={{width:"100%",padding:8,borderRadius:9,border:"1.5px dashed #d0d0d0",backgroundColor:copied?"#e8f5e9":"#fafafa",cursor:"pointer",fontSize:11,color:copied?"#2e7d32":"#777",fontWeight:500}}>{copied?"✓ Copiado":"🔗 Copiar enlace"}</button>
    </div>
  </div>;
}

function NLM({onClose,onCreate}) {
  const [n,setN]=useState(""); const [t,setT]=useState("todo"); const [c,setC]=useState(P[0]);
  return <div style={{position:"fixed",top:0,left:0,right:0,bottom:0,backgroundColor:"rgba(0,0,0,0.35)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(4px)"}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{background:"white",borderRadius:18,padding:22,width:"90%",maxWidth:370,boxShadow:"0 20px 50px rgba(0,0,0,0.15)"}}>
      <h3 style={{margin:"0 0 14px",fontSize:16,color:"#333"}}>Nueva lista</h3>
      <input value={n} onChange={e=>setN(e.target.value)} placeholder="Nombre..." autoFocus style={{width:"100%",padding:"8px 11px",borderRadius:9,border:"1.5px solid #e0e0e0",fontSize:12,outline:"none",marginBottom:12,boxSizing:"border-box"}}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:5,marginBottom:12}}>
        {LT.map(lt=><button key={lt.id} onClick={()=>setT(lt.id)} style={{padding:"8px 5px",borderRadius:9,border:t===lt.id?`2px solid ${c.hex}`:"2px solid #eee",backgroundColor:t===lt.id?c.light:"#fafafa",cursor:"pointer",fontSize:11,fontWeight:600,color:t===lt.id?"#333":"#888"}}>{lt.emoji} {lt.label}</button>)}
      </div>
      <CP colors={P} selected={c} onSelect={setC} label="Color"/>
      <div style={{display:"flex",gap:8,marginTop:14}}>
        <button onClick={onClose} style={{flex:1,padding:8,borderRadius:9,border:"1.5px solid #e0e0e0",backgroundColor:"white",cursor:"pointer",fontSize:11,fontWeight:600,color:"#777"}}>Cancelar</button>
        <button onClick={()=>{if(n.trim()){onCreate({name:n.trim(),type:t,color:c});onClose();}}} style={{flex:1,padding:8,borderRadius:9,border:"none",backgroundColor:c.hex,color:"white",cursor:"pointer",fontSize:11,fontWeight:700}}>Crear</button>
      </div>
    </div>
  </div>;
}

function ACM({onClose,onAdd,lc}) {
  const [sub,setSub]=useState(""); const [day,setDay]=useState("Lunes"); const [t1,setT1]=useState("09:00"); const [t2,setT2]=useState("10:00");
  const [room,setRoom]=useState(""); const [cc,setCc]=useState(CC[0]);
  const [sd,setSd]=useState(""); const [ed,setEd]=useState("");
  return <div style={{position:"fixed",top:0,left:0,right:0,bottom:0,backgroundColor:"rgba(0,0,0,0.35)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(4px)"}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{background:"white",borderRadius:18,padding:22,width:"90%",maxWidth:370,boxShadow:"0 20px 50px rgba(0,0,0,0.15)",maxHeight:"85vh",overflowY:"auto"}}>
      <h3 style={{margin:"0 0 12px",fontSize:16,color:"#333"}}>Nueva clase</h3>
      <input value={sub} onChange={e=>setSub(e.target.value)} placeholder="Asignatura..." autoFocus style={{width:"100%",padding:"8px 11px",borderRadius:9,border:"1.5px solid #e0e0e0",fontSize:12,outline:"none",marginBottom:8,boxSizing:"border-box"}}/>
      <div style={{fontSize:10,fontWeight:700,color:"#999",marginBottom:3,textTransform:"uppercase",letterSpacing:.8}}>Día</div>
      <div style={{display:"flex",gap:3,marginBottom:8,flexWrap:"wrap"}}>
        {WD.map(d=><button key={d} onClick={()=>setDay(d)} style={{padding:"4px 8px",borderRadius:7,border:day===d?`2px solid ${lc.hex}`:"1.5px solid #eee",backgroundColor:day===d?lc.light:"#fafafa",cursor:"pointer",fontSize:10,fontWeight:600,color:day===d?"#333":"#888"}}>{d}</button>)}
      </div>
      <div style={{display:"flex",gap:6,marginBottom:8}}>
        <div style={{flex:1}}><div style={{fontSize:9,fontWeight:700,color:"#999",marginBottom:2}}>INICIO</div><input type="time" value={t1} onChange={e=>setT1(e.target.value)} style={{width:"100%",padding:"6px 7px",borderRadius:7,border:"1.5px solid #eee",fontSize:12,outline:"none",boxSizing:"border-box"}}/></div>
        <div style={{flex:1}}><div style={{fontSize:9,fontWeight:700,color:"#999",marginBottom:2}}>FIN</div><input type="time" value={t2} onChange={e=>setT2(e.target.value)} style={{width:"100%",padding:"6px 7px",borderRadius:7,border:"1.5px solid #eee",fontSize:12,outline:"none",boxSizing:"border-box"}}/></div>
      </div>
      <input value={room} onChange={e=>setRoom(e.target.value)} placeholder="Aula / Lugar..." style={{width:"100%",padding:"8px 11px",borderRadius:9,border:"1.5px solid #e0e0e0",fontSize:12,outline:"none",marginBottom:8,boxSizing:"border-box"}}/>
      <div style={{fontSize:10,fontWeight:700,color:"#999",marginBottom:3,textTransform:"uppercase",letterSpacing:.8}}>Periodo (opcional)</div>
      <div style={{display:"flex",gap:6,marginBottom:8}}>
        <div style={{flex:1}}><div style={{fontSize:9,fontWeight:700,color:"#999",marginBottom:2}}>DESDE</div><input type="date" value={sd} onChange={e=>setSd(e.target.value)} style={{width:"100%",padding:"6px 5px",borderRadius:7,border:"1.5px solid #eee",fontSize:11,outline:"none",boxSizing:"border-box",color:"#666"}}/></div>
        <div style={{flex:1}}><div style={{fontSize:9,fontWeight:700,color:"#999",marginBottom:2}}>HASTA</div><input type="date" value={ed} onChange={e=>setEd(e.target.value)} style={{width:"100%",padding:"6px 5px",borderRadius:7,border:"1.5px solid #eee",fontSize:11,outline:"none",boxSizing:"border-box",color:"#666"}}/></div>
      </div>
      <CP colors={CC} selected={cc} onSelect={setCc} label="Color asignatura"/>
      <div style={{display:"flex",gap:8,marginTop:12}}>
        <button onClick={onClose} style={{flex:1,padding:8,borderRadius:9,border:"1.5px solid #e0e0e0",backgroundColor:"white",cursor:"pointer",fontSize:11,fontWeight:600,color:"#777"}}>Cancelar</button>
        <button onClick={()=>{if(sub.trim()){onAdd({id:gid(),subject:sub.trim(),day,time:t1,endTime:t2,room:room.trim(),classColor:cc,startDate:sd||null,endDate:ed||null});onClose();}}} style={{flex:1,padding:8,borderRadius:9,border:"none",backgroundColor:lc.hex,color:"white",cursor:"pointer",fontSize:11,fontWeight:700}}>Añadir</button>
      </div>
    </div>
  </div>;
}

// ── Widget ──
function WPrev({list,allLists,onClose}) {
  if(!list)return null;
  const td=new Date(); const yr=td.getFullYear(),mo=td.getMonth();
  const dim=new Date(yr,mo+1,0).getDate(); const fd=(new Date(yr,mo,1).getDay()+6)%7;
  const mn=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const allSch=allLists.filter(l=>l.type==="classes"&&l.schedule).flatMap(l=>l.schedule);
  const dm={"Lunes":0,"Martes":1,"Miércoles":2,"Jueves":3,"Viernes":4};
  const clsByWd={}; allSch.forEach(c=>{const w=dm[c.day];if(w!=null){if(!clsByWd[w])clsByWd[w]=[];clsByWd[w].push(c);}});
  const evByDay={}; allLists.filter(l=>l.type==="meetings").flatMap(l=>(l.items||[]).filter(i=>i.date&&!i.done)).forEach(it=>{const d=new Date(it.date);if(d.getMonth()===mo&&d.getFullYear()===yr){const day=d.getDate();if(!evByDay[day])evByDay[day]=[];evByDay[day].push(it);}});
  const tasks=allLists.filter(l=>l.type!=="meetings").flatMap(l=>(l.items||[]).filter(i=>!i.done&&i.starred)).slice(0,4);
  const cells=[]; for(let i=0;i<fd;i++)cells.push(<div key={`e${i}`} style={{minHeight:34}}/>);
  for(let d=1;d<=dim;d++){
    const isT=d===td.getDate(); const wd=(new Date(yr,mo,d).getDay()+6)%7; const dc=clsByWd[wd]||[]; const ev=evByDay[d]||[];
    cells.push(<div key={d} style={{textAlign:"center",borderRadius:5,padding:"2px 0",backgroundColor:isT?list.color.hex+"25":"transparent",border:isT?`1.5px solid ${list.color.hex}`:"1.5px solid transparent",minHeight:34,display:"flex",flexDirection:"column",alignItems:"center"}}>
      <div style={{fontSize:9,fontWeight:isT?800:400,color:isT?list.color.hex:"#666",marginBottom:1}}>{d}</div>
      {dc.slice(0,2).map((c,i)=><div key={i} style={{fontSize:5.5,fontWeight:700,color:"white",backgroundColor:c.classColor.hex,borderRadius:2,padding:"0.5px 2px",marginBottom:.5,maxWidth:"100%",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",lineHeight:1.3}}>{c.subject.split(" ")[0].slice(0,5)}</div>)}
      {ev.slice(0,1).map((e,i)=><div key={`v${i}`} style={{width:4,height:4,borderRadius:"50%",backgroundColor:e.color?.hex||"#aaa",marginTop:1}}/>)}
    </div>);
  }
  return <div style={{position:"fixed",top:0,left:0,right:0,bottom:0,backgroundColor:"rgba(0,0,0,0.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(8px)"}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{width:"90%",maxWidth:370,animation:"slideUp .3s ease"}}>
      <div style={{textAlign:"center",marginBottom:10}}><div style={{fontSize:13,fontWeight:600,color:"white"}}>Vista previa Widget</div></div>
      <div style={{background:"linear-gradient(145deg,#667eea 0%,#764ba2 100%)",borderRadius:26,padding:14,boxShadow:"0 20px 50px rgba(0,0,0,0.3)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8,padding:"0 4px"}}><span style={{color:"white",fontSize:11,fontWeight:600}}>9:41</span><div style={{width:14,height:9,borderRadius:2,border:"1.5px solid white",position:"relative"}}><div style={{position:"absolute",left:1.5,top:1.5,bottom:1.5,width:"70%",backgroundColor:"white",borderRadius:1}}/></div></div>
        <div style={{backgroundColor:"rgba(255,255,255,0.95)",borderRadius:16,padding:11,backdropFilter:"blur(20px)"}}>
          <div style={{textAlign:"center",fontWeight:700,fontSize:12,color:"#444",marginBottom:6}}>{mn[mo]} {yr}</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,marginBottom:2}}>{WDS.map(d=><div key={d} style={{textAlign:"center",fontSize:7,fontWeight:700,color:"#aaa"}}>{d}</div>)}</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1}}>{cells}</div>
          {tasks.length>0&&<div style={{marginTop:8,borderTop:"1px solid #f0f0f0",paddingTop:6}}>
            <div style={{fontSize:8,fontWeight:700,color:"#bbb",textTransform:"uppercase",letterSpacing:.8,marginBottom:4}}>Tareas destacadas</div>
            {tasks.map(it=><div key={it.id} style={{display:"flex",alignItems:"center",gap:4,padding:"2px 0",fontSize:10}}>
              <div style={{width:10,height:10,borderRadius:3,border:`1.5px solid ${it.color?.hex||"#ccc"}`,flexShrink:0}}/>
              <span style={{fontSize:7,flexShrink:0}}>⭐</span>
              <div style={{flex:1,color:"#555",fontWeight:it.urgent?600:400,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{it.urgent?"⚡":""}{it.text}</div>
            </div>)}
          </div>}
        </div>
      </div>
      <button onClick={onClose} style={{display:"block",margin:"12px auto 0",padding:"8px 22px",borderRadius:9,border:"none",backgroundColor:"rgba(255,255,255,0.9)",color:"#555",fontWeight:600,fontSize:11,cursor:"pointer"}}>Cerrar</button>
    </div>
  </div>;
}

// ═══ MAIN ═══
export default function App() {
  const [lists,setLists]=useState(INIT);
  const [alId,setAlId]=useState(1);
  const [sidebar,setSidebar]=useState(false);
  const [newList,setNewList]=useState(false);
  const [share,setShare]=useState(false);
  const [cal,setCal]=useState(false);
  const [sched,setSched]=useState(true);
  const [widget,setWidget]=useState(false);
  const [sortMenu,setSortMenu]=useState(false);
  const [addClass,setAddClass]=useState(false);
  const [showDone,setShowDone]=useState(true);
  const [scanner,setScanner]=useState(false);
  const [history,setHistory]=useState(false);
  const [nt,setNt]=useState("");
  const [nd,setNd]=useState("");
  const [nti,setNti]=useState("");
  const [np,setNp]=useState("");
  const [nml,setNml]=useState("");
  const [cpI,setCpI]=useState(null);
  const [di,setDi]=useState(null);
  const [doi,setDoi]=useState(null);
  const [vp,setVp]=useState(null);
  const ir=useRef();

  const al=lists.find(l=>l.id===alId);
  const {pending:sp,done:sd}=al?sortItems(al.items||[],al.sortMode):{pending:[],done:[]};
  const ul=(id,fn)=>setLists(ls=>ls.map(l=>l.id===id?fn(l):l));

  const addItem=()=>{
    if(!nt.trim()||!al)return;
    const mo=Math.max(0,...(al.items||[]).map(i=>i.order||0))+1;
    const it={id:gid(),text:nt.trim(),done:false,urgent:false,starred:false,color:null,order:mo,photo:null,
      ...(al.type==="meetings"&&{date:nd||null,time:nti||"09:00",meetLink:nml||""}),
      ...(al.type==="shopping"&&{price:np||"",qty:""}),
    };
    ul(alId,l=>({...l,items:[...(l.items||[]),it]}));
    setNt("");setNd("");setNti("");setNp("");setNml("");ir.current?.focus();
  };

  const addScannedItems=(items)=>{
    ul(alId,l=>{
      const maxO=Math.max(0,...(l.items||[]).map(i=>i.order||0));
      const newItems=items.map((it,i)=>({...it,order:maxO+1+i}));
      return {...l,items:[...(l.items||[]),...newItems]};
    });
  };

  const isColor=al?.sortMode==="color";
  const grouped=useMemo(()=>{
    if(!isColor)return sp.map(it=>({t:"i",item:it,k:it.id}));
    const r=[]; let lh="__";
    sp.forEach((item,idx)=>{const h=item.color?.hex||"none";if(h!==lh){r.push({t:"h",color:item.color,k:`h_${h}_${idx}`});lh=h;}r.push({t:"i",item,k:item.id});});
    return r;
  },[sp,isColor]);

  const renderItem=(item,idx,isDone)=>{
    const isSh=al.type==="shopping", isMt=al.type==="meetings";
    return <div key={item.id}
      draggable={!isDone&&al.sortMode==="manual"} onDragStart={e=>{if(al.sortMode!=="manual")return;setDi(item);e.dataTransfer.effectAllowed="move";}} onDragOver={e=>{e.preventDefault();if(item.id!==doi)setDoi(item.id);}} onDrop={e=>{e.preventDefault();if(!di||di.id===item.id){setDi(null);setDoi(null);return;}ul(alId,l=>{const p=l.items.filter(i=>!i.done).sort((a,b)=>(a.order||0)-(b.order||0));const d=l.items.filter(i=>i.done);const fi=p.findIndex(i=>i.id===di.id),ti=p.findIndex(i=>i.id===item.id);if(fi===-1||ti===-1)return l;const r=[...p];const[m]=r.splice(fi,1);r.splice(ti,0,m);return{...l,items:[...r.map((it,i)=>({...it,order:i})),...d]};});setDi(null);setDoi(null);}} onDragEnd={()=>{setDi(null);setDoi(null);}}
      style={{display:"flex",alignItems:"center",gap:6,padding:"7px 8px",marginBottom:3,borderRadius:10,
        backgroundColor:isDone?"#fafafa":(doi===item.id?al.color.hex+"12":item.urgent?(item.color?.hex||"#E53935")+"0a":item.color?(item.color.light||item.color.hex+"0a"):"white"),
        border:isDone?"1px solid #f0f0f0":(doi===item.id?`2px dashed ${al.color.hex}`:item.urgent?`1px solid ${(item.color?.hex||"#E53935")}20`:"1px solid #f0f0f0"),
        opacity:di?.id===item.id?.4:1,cursor:!isDone&&al.sortMode==="manual"?"grab":"default",position:"relative",transition:"all .12s",
        ...(item.color&&!isDone&&{borderLeft:`3px solid ${item.color.hex}`}),
      }}>
      {!isDone&&al.sortMode==="manual"&&<div style={{color:"#ccc",fontSize:10,cursor:"grab",flexShrink:0,userSelect:"none"}}>⠿</div>}
      <button onClick={()=>ul(alId,l=>({...l,items:l.items.map(i=>i.id===item.id?{...i,done:!i.done}:i)}))} style={{width:20,height:20,borderRadius:5,flexShrink:0,padding:0,cursor:"pointer",border:isDone?"none":`2px solid ${item.urgent?(item.color?.hex||"#E53935"):item.color?.hex||"#d0d0d0"}`,backgroundColor:isDone?al.color.hex+"50":"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:isDone?"white":"transparent",transition:"all .12s"}}
        onMouseEnter={e=>{if(!isDone){e.currentTarget.style.backgroundColor=(item.color?.hex||al.color.hex)+"20";e.currentTarget.style.color=item.color?.hex||al.color.hex;}}}
        onMouseLeave={e=>{if(!isDone){e.currentTarget.style.backgroundColor="transparent";e.currentTarget.style.color="transparent";}}}>✓</button>
      {!isDone&&<button onClick={()=>ul(alId,l=>({...l,items:l.items.map(i=>i.id===item.id?{...i,starred:!i.starred}:i)}))} style={{background:"none",border:"none",cursor:"pointer",fontSize:12,padding:0,flexShrink:0,lineHeight:1,filter:item.starred?"none":"grayscale(1) opacity(.2)",transition:"all .12s",transform:item.starred?"scale(1.05)":"scale(.85)"}}>⭐</button>}
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:14,fontWeight:item.urgent&&!isDone?600:isDone?400:500,color:isDone?"#bbb":"#333",textDecoration:isDone?"line-through":"none",textDecorationColor:"#d0d0d0",lineHeight:1.25}}>
          {item.urgent&&!isDone&&<span style={{marginRight:2}}>⚡</span>}{item.text}
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap",marginTop:1}}>
          {isSh&&item.price&&!isDone&&<span style={{fontSize:10,color:"#43A047",fontWeight:600}}>{parseFloat(item.price).toFixed(2)}€</span>}
          {isSh&&item.qty&&!isDone&&<span style={{fontSize:10,color:"#999"}}>×{item.qty}</span>}
          {item.date&&<span style={{fontSize:10,color:isDone?"#ccc":"#999"}}>📅 {new Date(item.date).toLocaleDateString("es-ES",{day:"numeric",month:"short"})}{item.time&&` · ${item.time}`}</span>}
          {isMt&&item.meetLink&&!isDone&&<a href={item.meetLink} target="_blank" rel="noreferrer" style={{fontSize:10,color:"#1a73e8",textDecoration:"none",display:"flex",alignItems:"center",gap:2}} onClick={e=>e.stopPropagation()}>🔗 Meet</a>}
        </div>
        {item.photo&&!isDone&&<div onClick={()=>setVp(item.photo)} style={{marginTop:3,cursor:"zoom-in"}}><img src={item.photo} alt="" style={{height:32,borderRadius:5,border:"1px solid #eee"}}/></div>}
      </div>
      <div style={{display:"flex",gap:1,flexShrink:0}}>
        {!isDone&&<PB photo={item.photo} onPhoto={p=>ul(alId,l=>({...l,items:l.items.map(i=>i.id===item.id?{...i,photo:p}:i)}))} size={22}/>}
        {!isDone&&<button onClick={()=>setCpI(cpI===item.id?null:item.id)} style={{width:22,height:22,borderRadius:5,border:"none",backgroundColor:cpI===item.id?"#f0f0f0":"transparent",cursor:"pointer",fontSize:10,display:"flex",alignItems:"center",justifyContent:"center",padding:0,opacity:.3}} onMouseEnter={e=>e.currentTarget.style.opacity=1} onMouseLeave={e=>e.currentTarget.style.opacity=.3}>🎨</button>}
        <button onClick={()=>ul(alId,l=>({...l,items:l.items.filter(i=>i.id!==item.id)}))} style={{width:22,height:22,borderRadius:5,border:"none",backgroundColor:"transparent",cursor:"pointer",fontSize:10,display:"flex",alignItems:"center",justifyContent:"center",padding:0,opacity:.2}} onMouseEnter={e=>e.currentTarget.style.opacity=.7} onMouseLeave={e=>e.currentTarget.style.opacity=.2}>🗑</button>
      </div>
      {cpI===item.id&&<ICP item={item} onSet={(c,u)=>ul(alId,l=>({...l,items:l.items.map(i=>i.id===item.id?{...i,color:c,urgent:u}:i)}))} onClose={()=>setCpI(null)}/>}
    </div>;
  };

  const pc=l=>(l.items||[]).filter(i=>!i.done).length;
  const uc=l=>(l.items||[]).filter(i=>i.urgent&&!i.done).length;
  const tp=(its,d)=>its.filter(i=>(d?i.done:!i.done)&&i.price).reduce((s,i)=>s+parseFloat(i.price||0),0).toFixed(2);

  return <div style={{fontFamily:"'DM Sans',sans-serif",minHeight:"100vh",background:"linear-gradient(160deg,#f8f6ff 0%,#f0f7f4 30%,#fff8f0 60%,#f6f0ff 100%)",display:"flex",maxWidth:480,margin:"0 auto",position:"relative",overflow:"hidden"}}>
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000&family=Playfair+Display:wght@700&display=swap');
      @keyframes slideUp{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}
      @keyframes fadeIn{from{opacity:0}to{opacity:1}}
      @keyframes spin{to{transform:rotate(360deg)}}
      input::placeholder{color:#bbb} *{box-sizing:border-box}
      ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:#ddd;border-radius:3px}
    `}</style>

    {sidebar&&<div style={{position:"fixed",top:0,left:0,right:0,bottom:0,backgroundColor:"rgba(0,0,0,0.3)",zIndex:500,backdropFilter:"blur(2px)"}} onClick={()=>setSidebar(false)}/>}
    <div style={{position:"fixed",top:0,left:sidebar?"max(0px,calc(50% - 240px))":"-280px",bottom:0,width:270,backgroundColor:"white",zIndex:600,transition:"left .3s ease",boxShadow:sidebar?"4px 0 20px rgba(0,0,0,0.1)":"none",padding:"18px 12px",display:"flex",flexDirection:"column",borderRadius:"0 18px 18px 0",overflowY:"auto"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18,padding:"0 4px"}}>
        <h2 style={{margin:0,fontSize:19,fontFamily:"'Playfair Display',serif",color:"#333"}}>Mis Listas</h2>
        <button onClick={()=>setSidebar(false)} style={{background:"none",border:"none",fontSize:15,cursor:"pointer",color:"#999"}}>✕</button>
      </div>
      {lists.map(list=>(
        <div key={list.id} style={{position:"relative"}}>
          <button onClick={()=>{setAlId(list.id);setSidebar(false);setCal(false);setSched(list.type==="classes");}} style={{width:"100%",padding:"9px 10px",borderRadius:9,border:"none",textAlign:"left",cursor:"pointer",backgroundColor:alId===list.id?list.color.light:"transparent",marginBottom:2,display:"flex",alignItems:"center",gap:8,transition:"all .12s"}}>
            <div style={{width:32,height:32,borderRadius:8,backgroundColor:list.color.hex,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>{LT.find(t=>t.id===list.type)?.emoji}</div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:12,fontWeight:600,color:"#333",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{list.name}</div>
              <div style={{fontSize:9,color:"#999",marginTop:1}}>{list.type==="classes"?`${(list.schedule||[]).length} clases`:`${pc(list)} pend.`}{uc(list)>0&&<span style={{color:"#E53935",fontWeight:600}}> · {uc(list)} urg.</span>}</div>
            </div>
            {list.shared.length>0&&<div style={{display:"flex"}}>{list.shared.slice(0,2).map((s,i)=><div key={i} style={{marginLeft:i>0?-5:0}}><Av name={s.name} size={18}/></div>)}</div>}
          </button>
          {lists.length>1&&<button onClick={()=>{const r=lists.filter(l=>l.id!==list.id);setLists(r);if(alId===list.id&&r.length)setAlId(r[0].id);}} style={{position:"absolute",right:3,top:3,background:"none",border:"none",fontSize:10,cursor:"pointer",color:"#ccc",padding:2,opacity:.3}} onMouseEnter={e=>e.target.style.opacity=1} onMouseLeave={e=>e.target.style.opacity=.3}>✕</button>}
        </div>
      ))}
      <button onClick={()=>setNewList(true)} style={{width:"100%",padding:"9px",borderRadius:9,border:"2px dashed #ddd",backgroundColor:"transparent",cursor:"pointer",fontSize:11,fontWeight:600,color:"#aaa",marginTop:6}}>+ Nueva lista</button>
    </div>

    <div style={{flex:1,display:"flex",flexDirection:"column",minHeight:"100vh"}}>
      {al&&<>
        <div style={{padding:"14px 14px 10px",background:`linear-gradient(135deg,${al.color.light},white)`,borderBottom:`1px solid ${al.color.hex}20`}}>
          <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
            <button onClick={()=>setSidebar(true)} style={{background:"white",border:"none",fontSize:15,cursor:"pointer",padding:"5px 8px",borderRadius:8,boxShadow:"0 1px 4px rgba(0,0,0,0.07)",lineHeight:1}}>☰</button>
            <div style={{flex:1,minWidth:0}}>
              <h1 style={{margin:0,fontSize:18,fontFamily:"'Playfair Display',serif",color:"#333",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{al.name}</h1>
              <div style={{fontSize:10,color:"#999",marginTop:1}}>
                {al.type==="classes"?`${(al.schedule||[]).length} clases · ${sp.length} tareas`:`${sp.length} pend. · ${sd.length} hechas`}
                {al.type==="shopping"&&sp.length>0&&<span style={{fontWeight:600,color:"#43A047"}}> · {tp(al.items,false)}€</span>}
              </div>
            </div>
            <div style={{display:"flex",gap:3}}>
              <button onClick={()=>setWidget(true)} title="Widget" style={{width:32,height:32,borderRadius:8,border:"none",backgroundColor:"white",fontSize:12,cursor:"pointer",boxShadow:"0 1px 3px rgba(0,0,0,0.07)",display:"flex",alignItems:"center",justifyContent:"center"}}>📱</button>
              {al.type==="shopping"&&(al.history||[]).length>0&&<button onClick={()=>setHistory(true)} title="Historial" style={{width:32,height:32,borderRadius:8,border:"none",backgroundColor:"white",fontSize:12,cursor:"pointer",boxShadow:"0 1px 3px rgba(0,0,0,0.07)",display:"flex",alignItems:"center",justifyContent:"center"}}>📊</button>}
              {(al.type==="meetings"||al.type==="classes")&&<button onClick={()=>setCal(!cal)} style={{width:32,height:32,borderRadius:8,border:"none",backgroundColor:cal?al.color.hex:"white",color:cal?"white":"#666",fontSize:12,cursor:"pointer",boxShadow:"0 1px 3px rgba(0,0,0,0.07)",display:"flex",alignItems:"center",justifyContent:"center"}}>📅</button>}
              {al.type==="classes"&&<button onClick={()=>setSched(!sched)} style={{width:32,height:32,borderRadius:8,border:"none",backgroundColor:sched?al.color.hex:"white",color:sched?"white":"#666",fontSize:12,cursor:"pointer",boxShadow:"0 1px 3px rgba(0,0,0,0.07)",display:"flex",alignItems:"center",justifyContent:"center"}}>🗓</button>}
              <button onClick={()=>setShare(true)} style={{width:32,height:32,borderRadius:8,border:"none",backgroundColor:"white",fontSize:12,cursor:"pointer",boxShadow:"0 1px 3px rgba(0,0,0,0.07)",display:"flex",alignItems:"center",justifyContent:"center"}}>👥</button>
            </div>
          </div>
          {al.shared.length>0&&<div style={{display:"flex",alignItems:"center",gap:4,marginBottom:6}}><span style={{fontSize:9,color:"#999"}}>Compartida:</span>{al.shared.map((s,i)=><div key={i} style={{marginLeft:i>0?-4:0}}><Av name={s.name} size={20}/></div>)}</div>}
          <div style={{display:"flex",alignItems:"center"}}>
            <div style={{position:"relative",marginLeft:"auto",flexShrink:0}}>
              <button onClick={()=>setSortMenu(!sortMenu)} style={{display:"flex",alignItems:"center",gap:3,padding:"3px 8px",borderRadius:14,border:"none",backgroundColor:"white",cursor:"pointer",fontSize:10,fontWeight:600,color:"#777",boxShadow:"0 1px 3px rgba(0,0,0,0.05)"}}>
                {SM.find(m=>m.id===al.sortMode)?.icon} {SM.find(m=>m.id===al.sortMode)?.label} <span style={{fontSize:7}}>▼</span>
              </button>
              {sortMenu&&<SSel current={al.sortMode} lc={al.color} onChange={m=>ul(alId,l=>({...l,sortMode:m}))} onClose={()=>setSortMenu(false)}/>}
            </div>
          </div>
        </div>

        {cal&&(al.type==="meetings"||al.type==="classes")&&<div style={{padding:"10px 14px 4px",animation:"fadeIn .3s ease"}}><CalView items={al.items} listColor={al.color} schedule={al.schedule} allLists={lists}/></div>}
        {al.type==="classes"&&sched&&al.schedule?.length>0&&<div style={{padding:"10px 14px 4px",animation:"fadeIn .3s ease"}}><SchedView schedule={al.schedule} listColor={al.color}/></div>}

        <div style={{flex:1,overflowY:"auto",padding:"8px 14px",paddingBottom:al.type==="classes"?130:105}}>
          {al.sortMode==="manual"&&sp.length>1&&<div style={{textAlign:"center",fontSize:9,color:"#ccc",marginBottom:5,fontStyle:"italic"}}>✋ Arrastra para reordenar</div>}
          {sp.length===0&&sd.length===0&&!(al.type==="classes"&&al.schedule?.length>0)&&<div style={{textAlign:"center",padding:"24px",color:"#ccc"}}><div style={{fontSize:32,marginBottom:6}}>✨</div><div style={{fontSize:12,fontWeight:500}}>Lista vacía</div></div>}
          {sp.length===0&&sd.length>0&&<div style={{textAlign:"center",padding:"16px",color:al.color.hex}}><div style={{fontSize:26,marginBottom:4}}>🎉</div><div style={{fontSize:12,fontWeight:600}}>¡Todo completado!</div></div>}

          {grouped.map((entry,idx)=>{
            if(entry.t==="h") return <div key={entry.k} style={{fontSize:9,fontWeight:700,color:entry.color?.hex||"#bbb",padding:"5px 4px 1px",display:"flex",alignItems:"center",gap:5}}>
              {entry.color?<><div style={{width:8,height:8,borderRadius:"50%",backgroundColor:entry.color.hex}}/>{entry.color.name}</>:<><div style={{width:8,height:8,borderRadius:"50%",border:"1.5px dashed #ccc"}}/>Sin color</>}
            </div>;
            return renderItem(entry.item,idx,false);
          })}

          {sd.length>0&&<div style={{marginTop:sp.length>0?14:4}}>
            <button onClick={()=>setShowDone(!showDone)} style={{display:"flex",alignItems:"center",gap:7,width:"100%",padding:"0 4px",marginBottom:6,background:"none",border:"none",cursor:"pointer"}}>
              <div style={{height:1,flex:1,background:`linear-gradient(to right,${al.color.hex}30,transparent)`}}/>
              <div style={{fontSize:10,fontWeight:700,color:al.color.hex,backgroundColor:al.color.light,padding:"3px 12px",borderRadius:14,display:"flex",alignItems:"center",gap:4,whiteSpace:"nowrap"}}>
                <span style={{fontSize:8,display:"inline-block",transform:showDone?"rotate(90deg)":"rotate(0deg)",transition:"transform .2s"}}>▶</span>
                ✓ Completadas · {sd.length}
              </div>
              <div style={{height:1,flex:1,background:`linear-gradient(to left,${al.color.hex}30,transparent)`}}/>
            </button>
            {showDone&&sd.map((it,i)=>renderItem(it,i,true))}
          </div>}
        </div>

        <div style={{position:"sticky",bottom:0,padding:"6px 14px 12px",background:"linear-gradient(transparent,white 12%)"}}>
          {al.type==="classes"&&<button onClick={()=>setAddClass(true)} style={{width:"100%",padding:"6px",borderRadius:9,border:`1.5px dashed ${al.color.hex}45`,backgroundColor:al.color.light,cursor:"pointer",fontSize:11,fontWeight:600,color:al.color.hex,marginBottom:4}}>+ Añadir clase al horario</button>}
          {al.type==="shopping"&&<button onClick={()=>setScanner(true)} style={{width:"100%",padding:"6px",borderRadius:9,border:`1.5px dashed #43A04740`,backgroundColor:"#E8F5E9",cursor:"pointer",fontSize:11,fontWeight:600,color:"#43A047",marginBottom:4}}>📸 Escanear ticket</button>}
          <div style={{display:"flex",gap:5,alignItems:"center",backgroundColor:"white",borderRadius:12,padding:"6px 8px",boxShadow:"0 3px 14px rgba(0,0,0,0.06)",border:`1.5px solid ${al.color.hex}20`}}>
            <input ref={ir} value={nt} onChange={e=>setNt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addItem()}
              placeholder={al.type==="meetings"?"Nueva reunión...":al.type==="shopping"?"Producto...":"Nueva tarea..."}
              style={{flex:1,border:"none",outline:"none",fontSize:13,padding:"4px 2px",backgroundColor:"transparent",minWidth:0}}/>
            {al.type==="meetings"&&<div style={{display:"flex",gap:2,flexShrink:0,alignItems:"center"}}>
              <input type="date" value={nd} onChange={e=>setNd(e.target.value)} style={{border:"1px solid #eee",borderRadius:6,padding:"2px 4px",fontSize:9,outline:"none",width:92,color:"#666"}}/>
              <input type="time" value={nti} onChange={e=>setNti(e.target.value)} style={{border:"1px solid #eee",borderRadius:6,padding:"2px 4px",fontSize:9,outline:"none",width:55,color:"#666"}}/>
              <input value={nml} onChange={e=>setNml(e.target.value)} placeholder="Meet link" style={{border:"1px solid #eee",borderRadius:6,padding:"2px 4px",fontSize:9,outline:"none",width:70,color:"#1a73e8"}}/>
            </div>}
            {al.type==="shopping"&&<input value={np} onChange={e=>setNp(e.target.value)} placeholder="€" style={{border:"1px solid #eee",borderRadius:6,padding:"2px 4px",fontSize:10,outline:"none",width:38,color:"#666",textAlign:"right",flexShrink:0}}/>}
            <button onClick={addItem} style={{width:32,height:32,borderRadius:9,border:"none",backgroundColor:al.color.hex,color:"white",fontSize:17,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:`0 2px 6px ${al.color.hex}40`,fontWeight:300,lineHeight:1}}>+</button>
          </div>
        </div>
      </>}
    </div>

    {newList&&<NLM onClose={()=>setNewList(false)} onCreate={({name,type,color})=>{const nl={id:gid(),name,type,color,shared:[],sortMode:"manual",items:[],...(type==="classes"&&{schedule:[]}),... (type==="shopping"&&{history:[]})};setLists(p=>[...p,nl]);setAlId(nl.id);setNewList(false);}}/>}
    {share&&al&&<ShareM list={al} onClose={()=>setShare(false)} onShare={n=>ul(alId,l=>({...l,shared:[...l.shared,{name:n}]}))}/>}
    {widget&&al&&<WPrev list={al} allLists={lists} onClose={()=>setWidget(false)}/>}
    {addClass&&al&&<ACM onClose={()=>setAddClass(false)} onAdd={cls=>ul(alId,l=>({...l,schedule:[...(l.schedule||[]),cls]}))} lc={al.color}/>}
    {scanner&&al&&<TicketScanner listColor={al.color} onAddItems={addScannedItems} onClose={()=>setScanner(false)}/>}
    {history&&al&&<HistoryView history={al.history||[]} listColor={al.color} onClose={()=>setHistory(false)}/>}
    {vp&&<div onClick={()=>setVp(null)} style={{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,0.7)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(6px)",cursor:"zoom-out"}}><img src={vp} alt="" style={{maxWidth:"90%",maxHeight:"80vh",borderRadius:14,boxShadow:"0 20px 50px rgba(0,0,0,0.4)"}}/></div>}
  </div>;
}
