import Papa from 'papaparse';
import csvText from './cards.csv?raw';
import type { TabuCard, CardRegion } from './types';
type CsvRow=Record<string,string>;
const parsed=Papa.parse<CsvRow>(csvText,{header:true,skipEmptyLines:true});
export const cards:TabuCard[]=parsed.data.map(row=>({id:row.id,category:row.category,word:row.word,forbidden:[row.forbidden1,row.forbidden2,row.forbidden3,row.forbidden4,row.forbidden5,row.forbidden6].filter(Boolean),difficulty:'Experte',region:(row.region||'ALLGEMEIN') as CardRegion}));
export const categories=[...new Set(cards.map(card=>card.category))].sort((a,b)=>a.localeCompare(b,'de'));
export const regions:CardRegion[]=['ALLGEMEIN','NRW','HAGEN'];
