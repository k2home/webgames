import type { SavedGame } from '../games/tabu/types';
const KEY='webgames-tabu-save';
export function loadGame():SavedGame|null{try{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw) as SavedGame:null}catch{return null}}
export function saveGame(game:SavedGame):void{localStorage.setItem(KEY,JSON.stringify(game))}
export function clearGame():void{localStorage.removeItem(KEY)}