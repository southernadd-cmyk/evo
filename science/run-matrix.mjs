import {tournament,equilibriumGap,POLICIES,bestResponse} from './matrix.mjs';
const split=process.argv[2]||'tuning';
const report=tournament({split});
console.log(JSON.stringify({...report,diagnostics:Object.fromEntries(Object.entries(POLICIES).map(([name,p])=>[name,{selfPlayGap:equilibriumGap(p,p),bestResponse:bestResponse(p)}]))},null,2));
