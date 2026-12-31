// SudokuKit QA — jsdom. Core logic hand-verified via independent solver below:
// generated puzzle must have exactly 1 solution; givens within range; daily deterministic.
const fs=require('fs');const{JSDOM}=require('../sundown/node_modules/jsdom');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m));};const errors=[];
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://abhiramunni.github.io/sudokukit/',pretendToBeVisual:true,
  beforeParse(w){w.addEventListener('error',e=>errors.push(e.message));
    w.HTMLElement.prototype.scrollIntoView=function(){};
    w.HTMLCanvasElement.prototype.getContext=function(){return null;};}});
const d=dom.window.document,$=id=>d.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const state=()=>JSON.parse(dom.window.localStorage.getItem('sudokukit_v1'));

// independent solver (count solutions, cap 2)
function countSol(board){
  const b=board.slice();let total=0;
  function cand(i){const used=new Set();const r=(i/9)|0,c=i%9;
    for(let k=0;k<9;k++){used.add(b[r*9+k]);used.add(b[k*9+c]);
      used.add(b[(((r/3)|0)*3+((k/3)|0))*9+((c/3)|0)*3+(k%3)]);}
    return [1,2,3,4,5,6,7,8,9].filter(x=>!used.has(x));}
  (function solve(){
    if(total>=2)return;
    let best=-1,bc=null;
    for(let i=0;i<81;i++)if(b[i]===0){const c=cand(i);if(!c.length)return;
      if(!bc||c.length<bc.length){best=i;bc=c;if(c.length===1)break;}}
    if(best===-1){total++;return;}
    for(const v of bc){b[best]=v;solve();b[best]=0;if(total>=2)return;}
  })();
  return total;
}
function validSolution(s){
  const want='123456789';
  for(let r=0;r<9;r++){if(s.slice(r*9,r*9+9).slice().sort().join('')!==want)return false;}
  for(let c=0;c<9;c++){const col=[];for(let r=0;r<9;r++)col.push(s[r*9+c]);
    if(col.sort().join('')!==want)return false;}
  for(let br=0;br<3;br++)for(let bc=0;bc<3;bc++){const box=[];
    for(let r=0;r<3;r++)for(let c=0;c<3;c++)box.push(s[(br*3+r)*9+bc*3+c]);
    if(box.sort().join('')!==want)return false;}
  return true;
}

(async()=>{await sleep(120);
// intro + coach
ok($('intro').querySelectorAll('.intro-grid span').length===9,'intro grid 9 cells');
$('intro').click();ok($('intro').classList.contains('done'),'intro tap-skip');
await sleep(600);
ok($('coach').classList.contains('show'),'coach opens first visit');
$('coachBtn').click();ok($('coachStep').textContent==='Step 2 of 3','coach step2');
$('coachBtn').click();ok($('coachBtn').textContent==='Start solving','coach final label');
$('coachBtn').click();ok(!$('coach').classList.contains('show'),'coach closes');

// boot dealt Daily medium
let s=state();
ok(s.game&&s.game.daily===true,'boot deals daily');
ok(s.game.diff==='medium','daily is medium');
const givens=s.game.puzzle.filter(v=>v!==0).length;
ok(givens>=30&&givens<=38,'medium givens ~34 got '+givens);
ok(validSolution(s.game.solution),'solution is a valid completed grid');
ok(countSol(s.game.puzzle)===1,'puzzle has exactly one solution');
ok(s.game.puzzle.every((v,i)=>v===0||v===s.game.solution[i]),'givens match solution');
ok(d.querySelectorAll('#board .cell').length===81,'81 cells rendered');
ok(d.querySelectorAll('#pad button').length===9,'9 pad tiles');
ok($('diffPill').textContent.includes('Daily'),'daily pill');
const dailyPuzzle=s.game.puzzle.join(',');

// daily deterministic: re-deal daily, same puzzle
$('dailyBtn').click();await sleep(30);
ok(state().game.puzzle.join(',')===dailyPuzzle,'daily puzzle deterministic for date');

// place a correct digit via pad
s=state();let empty=s.game.puzzle.findIndex(v=>v===0);
d.querySelectorAll('#board .cell')[empty].click();
ok(d.querySelectorAll('#board .cell')[empty].classList.contains('sel'),'cell selects');
ok(d.querySelectorAll('#board .cell.peer').length===20,'20 peers highlighted');
const correct=s.game.solution[empty];
d.querySelectorAll('#pad button')[correct-1].click();
ok(state().game.values[empty]===correct,'correct digit placed');
ok($('mistakes').textContent==='0','no mistake for correct');

// wrong digit counts a mistake + red
s=state();let empty2=s.game.values.findIndex((v,i)=>v===0);
d.querySelectorAll('#board .cell')[empty2].click();
const wrong=(s.game.solution[empty2]%9)+1;
d.querySelectorAll('#pad button')[wrong-1].click();
ok(state().game.mistakes===1,'mistake counted');
ok(d.querySelectorAll('#board .cell')[empty2].classList.contains('wrong'),'wrong cell marked');
// check button reports it
$('checkBtn').click();
ok($('gameMsg').textContent.includes('1 cell is wrong'),'check reports 1 wrong: '+$('gameMsg').textContent);
// undo removes wrong entry and mistake
$('undoBtn').click();
ok(state().game.values[empty2]===0,'undo cleared cell');
ok(state().game.mistakes===0,'undo restored mistakes');

// notes mode
$('notesBtn').click();
ok($('notesBtn').classList.contains('on'),'notes mode on');
d.querySelectorAll('#board .cell')[empty2].click();
d.querySelectorAll('#pad button')[0].click();
d.querySelectorAll('#pad button')[1].click();
ok(state().game.notes[empty2].join(',')==='1,2','notes recorded 1,2 got '+state().game.notes[empty2]);
ok(d.querySelectorAll('#board .cell')[empty2].querySelector('.notes')!==null,'notes rendered');
d.querySelectorAll('#pad button')[0].click();
ok(state().game.notes[empty2].join(',')==='2','note toggles off');
$('notesBtn').click();

// given cell cannot change
s=state();const givenIdx=s.game.puzzle.findIndex(v=>v!==0);
d.querySelectorAll('#board .cell')[givenIdx].click();
const before=state().game.values[givenIdx];
d.querySelectorAll('#pad button')[(before%9)].click();
ok(state().game.values[givenIdx]===before,'given cell immutable');

// hint fills selected empty correctly
s=state();let empty3=s.game.values.findIndex(v=>v===0);
d.querySelectorAll('#board .cell')[empty3].click();
$('hintBtn').click();
ok(state().game.values[empty3]===state().game.solution[empty3],'hint reveals correct digit');
ok(state().game.hints===1,'hint counted');
ok(d.querySelectorAll('#board .cell')[empty3].classList.contains('hinted'),'hinted style');

// erase
s=state();let filled=s.game.values.findIndex((v,i)=>v!==0&&s.game.puzzle[i]===0);
d.querySelectorAll('#board .cell')[filled].click();
$('eraseBtn').click();
ok(state().game.values[filled]===0,'erase clears entry');

// pause veil
$('pauseBtn').click();
ok($('pauseVeil').classList.contains('show'),'pause veil shows');
$('resumeBtn').click();
ok(!$('pauseVeil').classList.contains('show'),'resume hides veil');

// difficulty switch: easy has more givens than expert (ranges)
d.querySelector('#diffSeg button[data-diff="easy"]').click();await sleep(30);
const easyGivens=state().game.puzzle.filter(v=>v!==0).length;
ok(easyGivens>=38&&easyGivens<=46,'easy givens ~42 got '+easyGivens);
ok(countSol(state().game.puzzle)===1,'easy unique solution');
d.querySelector('#diffSeg button[data-diff="expert"]').click();await sleep(30);
const expGivens=state().game.puzzle.filter(v=>v!==0).length;
ok(expGivens>=22&&expGivens<=30,'expert givens ~24 got '+expGivens);
ok(countSol(state().game.puzzle)===1,'expert unique solution');
ok(easyGivens>expGivens,'easy gives more than expert');

// solve whole easy puzzle via hints -> win state + stats
d.querySelector('#diffSeg button[data-diff="easy"]').click();await sleep(30);
const wonBefore=state().stats.won;
for(let guard=0;guard<90;guard++){
  const g=state().game;
  const idx=g.values.findIndex((v,i)=>v!==g.solution[i]);
  if(idx===-1)break;
  d.querySelectorAll('#board .cell')[idx].click();
  $('hintBtn').click();
}
await sleep(30);
ok(state().game.done===true,'game done after full solve');
ok($('gameMsg').textContent.includes('Solved in'),'win message');
ok(state().stats.won===wonBefore+1,'won stat incremented once');
ok(state().stats.streak>=1,'streak started');
ok(state().stats.best.easy!==undefined,'best easy recorded');
ok($('progressBar').style.width==='100%','progress 100%');
ok($('statWon').textContent===String(state().stats.won),'hero won stat matches');

// restart same puzzle
const puzzleBefore=state().game.puzzle.join(',');
$('restartBtn').click();
ok(state().game.puzzle.join(',')===puzzleBefore,'restart keeps puzzle');
ok(state().game.values.join(',')===state().game.puzzle.join(','),'restart clears entries');
ok(state().game.mistakes===0&&state().game.hints===0,'restart resets counters');

// keyboard input
s=state();let ke=s.game.values.findIndex(v=>v===0);
d.querySelectorAll('#board .cell')[ke].click();
d.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:String(s.game.solution[ke]),bubbles:true}));
ok(state().game.values[ke]===s.game.solution[ke],'keyboard digit places');
d.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
ok(d.querySelectorAll('#board .cell')[ke+1].classList.contains('sel')||ke%9===8,'arrow moves selection');

// content sections
ok(d.querySelectorAll('#techCards .card').length===6,'6 technique cards');
ok(d.querySelectorAll('#guideList details').length===6,'6 guides');
ok(d.querySelectorAll('#ledgerGrid .stat').length===9,'9 ledger tiles');
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html.replace(/[\u2600-\u27BF]/g,'')),'no pictographic emoji');
ok(errors.length===0,'zero uncaught JS errors: '+errors.join('; '));

console.log(`\nSudokuKit QA: ${pass}/${pass+fail} passed`);
process.exit(fail?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
