import {train,evaluate,defensive,randomPolicy} from './evolve.mjs';
import {DEFAULT,fuzzyPolicy} from './fuzzy.mjs';
import {baseline} from './arena.mjs';
import {SEEDS} from './matrix.mjs';
const t=train();
const panel=[baseline,fuzzyPolicy(defensive),randomPolicy];
const compact=({results,...metrics})=>metrics;
// Holdout is evaluation only. Do not select or tune using these results.
const report={...t,validation:{seeds:[...SEEDS.holdout],default:compact(evaluate(DEFAULT,{seeds:SEEDS.holdout,opponents:panel})),champion:compact(evaluate(t.champion.weights,{seeds:SEEDS.holdout,opponents:panel}))}};
console.log(JSON.stringify(report));
