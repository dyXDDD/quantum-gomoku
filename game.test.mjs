import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, BLACK, WHITE, chooseMove, collapse, forecast, hasFivePoints, winningLines } from './game.mjs';
import { words } from './i18n.mjs';

function random(seed = 181) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed/4294967296;
  };
}

test('First moves, independent restrictions and legal weak repeats', () => {
  const game = new Game();
  assert.equal(game.observe(), false);
  assert.equal(game.place(0,10), false);
  for (const [i,p] of [90,10,70,30,70,30,90,10].entries()) {
    if (i===2 || i===3) assert.equal(game.place(i,i===2?90:10),false);
    if (i) assert.equal(game.place(0,p),false);
    assert.ok(game.place(i,p));
    assert.equal(game.place(i+1,p),false);
    assert.ok(game.pass());
  }
});

test('A failed observation preserves the probabilities and consumes exactly one use', () => {
  const game = new Game();
  game.place(10,90);
  assert.ok(game.observe(()=>.95));
  assert.equal(game.state.result.colors[10], WHITE);
  assert.equal(game.state.board[10],90);
  assert.equal(game.state.left[BLACK],4);
  assert.equal(game.observe(),false);
  assert.ok(game.resume());
  assert.equal(game.state.side,WHITE);
  game.place(11,10);
  game.observe(()=>0);
  assert.equal(game.state.result.colors[10],BLACK);
  assert.equal(game.history[2].result.colors[10],WHITE);
  game.resume();
  assert.equal(game.place(12,90),false);
  assert.ok(game.undo());
  assert.equal(game.state.side,WHITE);
  assert.deepEqual(game.state.left,[0,4,5]);
  assert.equal(game.state.board[11],0);
});

test('The same five can be won by the opponent, and only an observation can win', () => {
  const game = new Game();
  for (const [i,p] of [90,10,70,30,90].entries()) {
    game.place(i,p);
    if (i<4) game.pass();
  }
  assert.equal(game.state.phase,'decide');
  assert.ok(game.observe(()=>.99));
  assert.equal(game.state.result.winner,WHITE);
  assert.equal(game.state.phase,'done');
  assert.equal(game.pass(),false);
  assert.equal(game.resume(),false);
});

test('Simultaneous lines favor the observer and long lines count', () => {
  const board = Array(225).fill(0);
  board.fill(90,0,6); board.fill(10,15,20);
  for (const side of [BLACK,WHITE]) {
    const result = collapse(board,15,side,()=>.5);
    assert.equal(result.winner,side);
    assert.equal(result.lines[BLACK].length,2);
    assert.equal(result.lines[WHITE].length,1);
    assert.equal(forecast(board,15,side,10,()=>.5)[side],1);
  }
});

test('All four axes, edges and no wrapping on all sizes', () => {
  for(const n of [13,15,19]) {
    for(const [start,dir] of [[n-5,1],[n-1,n],[0,n+1],[n-1,n-1]]) {
      const colors = Array(n*n).fill(0);
      for (let k=0;k<5;k++) colors[start+k*dir]=WHITE;
      assert.equal(winningLines(colors,n)[WHITE].length,1);
    }
    assert.equal(hasFivePoints(Array(n*n).fill(0).fill(10,n-2,n+3),n),false);
  }
});

test('Custom colors, white first, running out on one side, and a draw', () => {
  const game = new Game({size:13,first:WHITE,budget:1,strong:95,weak:60});
  assert.ok(game.place(0,5));
  game.observe(); game.resume();
  game.place(1,95); game.pass();
  assert.ok(game.place(2,40));
  assert.equal(game.state.side,BLACK);
  assert.equal(game.state.phase,'place');
  game.place(3,60); game.observe();
  assert.equal(game.state.phase,'done');
  assert.equal(game.state.result.winner,0);
});

test('A full board gets a free final observation', () => {
  const game = new Game({size:13});
  for(let i=0;i<169;i++) {
    assert.ok(game.place(i,i%2===0?70:30));
    if (i<168) assert.ok(game.pass());
  }
  assert.equal(game.state.phase,'done');
  assert.equal(game.state.event,'full');
  assert.deepEqual(game.state.left,[0,5,5]);
});

test('Monte Carlo uses shared points for overlapping windows', () => {
  const board = Array(225).fill(0).fill(70,0,6);
  const odds = forecast(board,15,1,50000,random());
  assert.ok(Math.abs(odds[1] - (2*.7**5 - .7**6)) < .008);
  assert.ok(Math.abs(odds[2] - (2*.3**5 - .3**6)) < .002);
  assert.ok(Math.abs(odds[0]+odds[1]+odds[2]-1)<1e-10);
});

test('CPU replies legally, and undo removes the pair', () => {
  const game = new Game({ai:true});
  game.place(112,90);game.pass();
  const reply = chooseMove(game, random());
  assert.ok(game.place(reply.i,reply.p)); game.pass();
  assert.ok(game.undo());
  assert.equal(game.state.move,0);
  assert.equal(game.history.length,1);
});

test('Computer games reach a terminal state for every board size', () => {
  const rng = random(509);
  for (const size of [13,15,19]) for(const first of [BLACK,WHITE]) {
    const game = new Game({size,first});
    while(game.state.phase!=='done'){
      const {i,p,observe}=chooseMove(game,rng);
      assert.ok(game.place(i,p));
      if(game.state.phase==='decide') assert.ok(observe?game.observe(rng):game.pass());
      if(game.state.phase==='reveal') assert.ok(game.resume());
      assert.ok(game.state.move<=size*size);
    }
    assert.ok(game.state.result);
  }
});

test('All language packs have identical keys and placeholders', () => {
  const keys = Object.keys(words.zh).sort();
  const placeholders = v => (JSON.stringify(v).match(/{\w+}/g) || []).sort();
  for (const pack of Object.values(words)) {
    assert.deepEqual(Object.keys(pack).sort(),keys);
    for (const key of keys) assert.deepEqual(placeholders(pack[key]),placeholders(words.zh[key]));
    assert.equal(pack.explain.length,words.zh.explain.length);
  }
});
