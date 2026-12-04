export function calculateDeviation(estimate, reference) {
  if (!Number.isFinite(estimate) || !Number.isFinite(reference)) return Number.POSITIVE_INFINITY;
  if (reference === 0) return Math.abs(estimate);
  return (Math.abs(estimate - reference) / Math.abs(reference)) * 100;
}
export function pointsForDeviation(deviation) {
  if (deviation < 1) return 100;
  if (deviation < 5) return 80;
  if (deviation < 10) return 60;
  if (deviation < 20) return 40;
  if (deviation < 35) return 20;
  if (deviation < 50) return 10;
  return 0;
}
export function scoreEstimates(estimates, reference) {
  const sorted = estimates.map(item => {
    const deviation = calculateDeviation(item.value, reference);
    return { teamId: item.teamId, deviation, points: reference === 0 ? (item.value === 0 ? 100 : 0) : pointsForDeviation(deviation) };
  }).sort((a,b) => a.deviation-b.deviation);
  let rank=0;let previous;
  return sorted.map((item,index)=>{
    if(previous===undefined||Math.abs(item.deviation-previous)>1e-9)rank=index+1;
    previous=item.deviation;
    return {...item,rank};
  });
}
