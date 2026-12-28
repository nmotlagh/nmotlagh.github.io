// Run from the repository root with Node 24 using node tests/curve.mjs.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const {curveOf, thresholdAtCoverage, XMIN, XMAX} = await import(pathToFileURL(resolve('src/lib/abstain-fig.ts')));
const {splitAt} = await import(pathToFileURL(resolve('src/lib/abstain.ts')));
const {test} = JSON.parse(readFileSync('src/data/abstain-demo.json','utf8'));
function fixture(scores) {
  return {
    right: scores.filter((_,i) => i%3!==2),
    wrong: scores.filter((_,i) => i%3===2),
  };
}
function check(name, {right,wrong}, expected) {
  const c = curveOf(right,wrong);
  const counts=[];
  let failures = 0;
  for(let i=0; i<c.pts.length; i+=2) {
    const coverage = c.pts[i];
    const t = thresholdAtCoverage(c,coverage);
    const s = splitAt(right,wrong,t);
    const declined = Math.round(c.n*(1-coverage));
    if (s.coverage!==coverage || s.selectAcc!==c.pts[i+1] || s.answered<100 || s.declined!==declined || i>0 && coverage>=c.pts[i-2]) failures++;
    counts.push(declined);
  }
  if (expected && JSON.stringify(counts)!==JSON.stringify(expected)) failures++;
  if (!counts.length && c.n>=100) failures++;
  console.log(name, 'points',counts.length,'failures',failures);
  return failures;
}
const range=(n,func)=>Array.from({length:n},(_,i)=>func(i));
const failures=[
  check('demo',test),
  check('untied',fixture(range(233,i=>i)),[0,50,100,133]),
  check('tie spans correct and incorrect',fixture(range(250,i=>i===50?49:i)),[0,51,100,150]),
  check('large tie',fixture(range(350,i=>i<168?0:i)),[0,168,200,250]),
  check('uniform',fixture(range(300,()=>0)),[0]),
  check('tail tie crosses cutoff',fixture(range(203,i=>i<102?i:102)),[0,50,100]),
  check('short',fixture(range(99,i=>i)),[]),
  check('minimum',fixture(range(100,i=>i)),[0]),
  check('clipped',fixture(range(300,i=>i<5?XMIN-10:i>103?XMAX+1:i)),[5,50,100,104]),
  check('all right',{right:range(255,i=>i),wrong:[]},[0,50,100,150,155]),
  check('all wrong',{right:[],wrong:range(255,i=>i)},[0,50,100,150,155]),
];
assert.strictEqual(failures.reduce((a,b)=>a+b,0),0);
