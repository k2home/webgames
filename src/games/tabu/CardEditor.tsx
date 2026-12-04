import {useMemo,useState} from 'react';
import {ArrowLeft,Download,Search,Save} from 'lucide-react';
import Papa from 'papaparse';
import csvText from './cards.csv?raw';

type CsvRows = string[][];
export default function CardEditor({onBack}:{onBack:()=>void}){
  const [rows,setRows]=useState<CsvRows>(()=>Papa.parse<string[]>(csvText,{header:false,skipEmptyLines:true}).data);
  const [query,setQuery]=useState('');
  const [saved,setSaved]=useState(false);
  const header=rows[0]??[];
  const cards=rows.slice(1);
  const visible=useMemo(()=>cards.filter(row=>!query.trim()||row.join(' ').toLocaleLowerCase('de').includes(query.trim().toLocaleLowerCase('de'))),[rows,query]);
  function updateCell(id:string,column:number,value:string){
    setRows(current=>current.map((row,index)=>index>0&&row[0]===id?row.map((cell,i)=>i===column?value:cell):row));
    setSaved(false);
  }
  function saveCsv(){
    const csv='\uFEFF'+Papa.unparse(rows,{delimiter:',',quotes:true});
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;link.download='cards.csv';document.body.appendChild(link);link.click();link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
    setSaved(true);
  }
  return <section className="editor-layout">
    <div className="editor-heading">
      <div><div className="eyebrow">KÄMMEREI-EDITION NRW</div><h1>Karten <span>bearbeiten.</span></h1><p>Ändere den gesuchten Begriff oder die sechs Wörter, die beim Erklären tabu sind. Deine Änderungen werden beim Speichern als CSV-Datei heruntergeladen.</p></div>
      <button className="subtle-button" onClick={onBack}><ArrowLeft size={16}/> Zurück</button>
    </div>
    <div className="editor-toolbar">
      <label className="editor-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Karte, Kategorie oder Begriff suchen …"/></label>
      <span className="muted">{visible.length} von {cards.length} Karten</span>
      <button className="primary-button" onClick={saveCsv}><Save size={16}/> Speichern & CSV herunterladen</button>
    </div>
    {saved&&<p className="editor-success"><Download size={15}/> cards.csv wurde heruntergeladen. Lade die Datei anschließend in GitHub unter src/games/tabu/cards.csv hoch.</p>}
    <div className="editor-list">{visible.map(row=><article className="editor-card" key={row[0]}>
      <div className="editor-card-heading"><span className="editor-id">KARTE {row[0]}</span><strong>{row[1]}</strong></div>
      <label className="editor-main-word">Gesuchter Begriff<input value={row[2]??''} onChange={e=>updateCell(row[0],2,e.target.value)} /></label>
      <div className="editor-forbidden"><span className="eyebrow">SECHS TABU-BEGRIFFE</span><div>{[3,4,5,6,7,8].map((column,i)=><label key={column}><small>{i+1}</small><input aria-label={'Tabu-Begriff '+(i+1)+' für '+row[2]} value={row[column]??''} onChange={e=>updateCell(row[0],column,e.target.value)}/></label>)}</div></div>
    </article>)}</div>
    <div className="editor-bottom"><button className="subtle-button" onClick={onBack}><ArrowLeft size={16}/> Zurück zum Spiel</button><button className="primary-button" onClick={saveCsv}><Save size={16}/> Speichern & CSV herunterladen</button></div>
  </section>;
}
