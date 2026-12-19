// Run with node test.cjs. Stub DOM and audio, replay keyboard inputs at 60 Hz.
const vm=require('node:vm');
const stub=new Proxy(()=>stub,{get:()=>stub});
vm.runInNewContext(require('node:fs').readFileSync('game.js','utf8')+`
sound=false;
const routes=[[6,43,91,138],[17,65,127],[0,45,80,117],[21,64,108,162,207,253],[34,72,108,145],[1,36,76,108,143],[9,55,105,155,201,255],[0,38,74,116,167]];
for(const [n,jumps] of routes.entries()){
 for(let f=0;f<450&&level===n&&!won;f++){
  keys.clear();press(back?'ArrowLeft':'ArrowRight');
  if(jumps.includes(f))press('Space');
  step();draw();
  if(dead)throw Error('Fall on roof '+(n+1));
 }
 if(level===n&&!won)throw Error('Timeout');
}
if(!won)throw Error('Missing victory');
retry();keys.clear();press('ArrowRight');
for(let i=0;i<75;i++)step();
if(deaths!==1)throw Error('Expected a fall');
console.log('All roofs cleared and fall detected');
`,{document:stub,performance,requestAnimationFrame(){},console,onkeydown:null,onkeyup:null,onblur:null});
