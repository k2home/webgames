import {useMemo,useState} from 'react';
import {ArrowLeft,Search,Save} from 'lucide-react';
import Papa from 'papaparse';
import csvText from './cards.csv?raw';
type CsvRows=string[][];
export default function CardEditor({onBack}:{onBack:()=>void}){
 const [rows,setRows]=useState<CsvRows>(()=>Papa.parse<string[]>(csvText,{header:false,skipEmptyLines:true}).data);
 const [query,setQuery]=useState('');const [saving,setSaving]=useState(false);const [message,setMessage]=useState('');
 const cards=rows.slice(1);
 const visible=useMemo(()=>cards.filter(row=>!query.trim()||row.join(' ').toLocaleLowerCase('de').includes(query.trim().toLocaleLowerCase('de'))),[rows,query]);
 function updateCell(id:string,column:number,value:string){setRows(current=>current.map((row,index)=>index>0&&row[0]===id?row.map((cell,i)=>i===column?value:cell):row));setMessage('');}
 async function saveCsv(){
  const password=window.prompt('Bitte das Server-Kennwort für die Kartenverwaltung eingeben:');if(password===null)return;
  setSaving(true);setMessage('');
  try{
   const csv=Papa.unparse(rows,{delimiter:',',quotes:true});
   const response=await fetch('/api/tabu/cards',{method:'PUT',headers:{'Content-Type':'application/json','Authorization':`Bearer ${password}`},body:JSON.stringify({csv})});
   const result=await response.json();if(!response.ok)throw new Error(result.error||'Speichern fehlgeschlagen.');
   setMessage('Gespeichert! Die CSV wurde auf dem Server überschrieben und Webgames neu gebaut. Die Seite wird aktualisiert …');
   window.setTimeout(()=>window.location.reload(),1800);
  }catch(error){setMessage(error instanceof Error?error.message:'Unbekannter Fehler beim Speichern.');}
  finally{setSaving(false);}
 }
 return <section className="editor-layout">
  <div className="editor-heading"><div><div className="eyebrow">KÄMMEREI-EDITION NRW</div><h1>Karten <span>bearbeiten.</span></h1><p>Ändere den gesuchten Begriff oder die sechs Wörter, die beim Erklären tabu sind. Beim Speichern wird die CSV direkt auf dem Server überschrieben und das Spiel neu veröffentlicht.</p></div><button className="subtle-button" onClick={onBack}><ArrowLeft size={16}/> Zurück</button></div>
  <div className="editor-toolbar"><label className="editor-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Karte, Kategorie oder Begriff suchen …"/></label><span className="muted">{visible.length} von {cards.length} Karten</span><button className="primary-button" onClick={saveCsv} disabled={saving}><Save size={16}/>{saving?'Speichere auf dem Server …':'Speichern'}</button></div>
  {message&&<p className={message.startsWith('Gespeichert')?'editor-success':'editor-error'}>{message}</p>}
  <div className="editor-list">{visible.map(row=><article className="editor-card" key={row[0]}><div className="editor-card-heading"><span className="editor-id">KARTE {row[0]}</span><strong>{row[1]}</strong></div><label className="editor-main-word">Gesuchter Begriff<input value={row[2]??''} onChange={e=>updateCell(row[0],2,e.target.value)}/></label><div className="editor-forbidden"><span className="eyebrow">SECHS TABU-BEGRIFFE</span><div>{[3,4,5,6,7,8].map((column,i)=><label key={column}><small>{i+1}</small><input aria-label={'Tabu-Begriff '+(i+1)+' für '+row[2]} value={row[column]??''} onChange={e=>updateCell(row[0],column,e.target.value)}/></label>)}</div></div></article>)}</div>
  <div className="editor-bottom"><button className="subtle-button" onClick={onBack}><ArrowLeft size={16}/> Zurück zum Spiel</button><button className="primary-button" onClick={saveCsv} disabled={saving}><Save size={16}/>{saving?'Speichere …':'Speichern'}</button></div>
 </section>;
}
