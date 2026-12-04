export interface TabuCard { id:string; category:string; word:string; forbidden:string[] }
export interface Team { id:string; name:string; score:number }
export interface GameSettings { roundSeconds:number; pointsCorrect:number; pointsSkip:number; pointsViolation:number; skipsPerTurn:number; categories:string[] }
export interface SavedGame { teams:Team[]; settings:GameSettings; round:number; activeTeam:number }