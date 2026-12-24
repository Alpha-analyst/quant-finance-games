/* plays every scene without a screen: draws every state at two widths, checks each puzzle fails at the start and passes with the answer */
const fs=require('fs'),vm=require('vm');const c=vm.createContext({console,Math,process});
const src=['kit','python','case1-2','case3-4','case5-6','case7-8'].map(f=>fs.readFileSync(__dirname+'/../../show-your-working/game/'+f+'.js','utf8')).join('\n')+`
;let bad=0,words=0,n=0;const say=(...a)=>{bad++;console.log('!!',...a)};
const run=s=>{const r=Py.run(s.src,7,s.vars||{});Object.assign(s,{out:r.out,env:r.env,err:r.err,line:r.line});return r};
for(const C of CASES)for(const S of C.scenes){n++;const s=S.init();if(S.code)s.vars=C.data();const chk=(w)=>{for(const W of [330,640,860]){const g={w:W};g.h=(S.h&&S.h(s,W))||Math.max(250,Math.min(360,W*.5));const o=S.draw(s,g);if(/NaN|undefined|Infinity/.test(o))say(S.id,w,'bad drawing',(o.match(/.{60}(NaN|undefined|Infinity).{30}/)||[''])[0]);const xs=[...o.matchAll(/<text x="([-\\d.]+)" y="([-\\d.]+)" text-anchor="(\\w+)" class="([^"]*)">([^<]*)/g)];for(const m of xs){const len=[...m[5]].length*(m[4].includes('big')?9.5:m[4].includes('tick')?6.6:7.3),x=+m[1],a=m[3]==='middle'?x-len/2:m[3]==='end'?x-len:x;if(a<-4||a+len>W+4)say(S.id,w,W,'text off page:',m[5],Math.round(a),Math.round(a+len));if(+m[2]>g.h+2||+m[2]<8)say(S.id,w,W,'text high/low',m[5],m[2],g.h)}}if(S.read)for(const[a,b]of S.read(s))if(/NaN|undefined/.test(a+b))say(S.id,'read',a,b)};
 chk('start');S.beats.forEach((b,i)=>{
  if(b.name){return}
  if(Array.isArray(b)){if(b[2]){Object.assign(s,b[2]);if(S.fix)S.fix(s,Object.keys(b[2])[0])}if(s.run){const r=run(s);if(r.err)say(S.id,i,'code',r.err,r.line);s.run=0}
   const t=typeof b[1]==='function'?b[1](s):b[1];if(/NaN|undefined/.test(t))say(S.id,i,t);words+=t.split(' ').length;if(t.split(' ').length>58)console.log('long',S.id,i,t.split(' ').length);chk(i);return}
  if(b.set)for(const k in b.set)for(const m of['min','max'])if(k in s){s[k]=Math.min(Math.max(s[k],b.set[k].min),b.set[k].max)}
  if(b.work){const w=()=>{if(S.code)run(s);return b.work(s)};let r=w();if(r.every(x=>x[1]))say(S.id,i,'already solved at start');const t=b.noM&&b.noM(s);if(t&&/undefined/.test(t))say(S.id,t);b.no(s);if(b.fail)b.fail(s);chk(i+'fail');
   if(!S.code&&b.show.length){ // how wide is the window of right answers?
     const k=b.show[b.show.length-1],q={...S.ctl[k],...(b.set||{})[k]};if(q.min!==undefined){const keep={...s};Object.assign(s,b.sol);if(S.fix)S.fix(s,Object.keys(b.sol)[0]);const ok=[];for(let v=q.min;v<=q.max+1e-9;v+=q.step){s[k]=+v.toFixed(4);if(b.work(s).every(x=>x[1]))ok.push(s[k])}console.log(S.id,'right:',k,ok[0],'to',ok[ok.length-1],'('+ok.length+')');Object.assign(s,keep)}}
   Object.assign(s,b.sol);if(S.fix)S.fix(s,Object.keys(b.sol)[0]);r=w();if(!r.every(x=>x[1]))say(S.id,i,'answer fails',JSON.stringify(r));if(b.after)b.after(s);chk(i+'win');for(const x of r)if(/NaN|undefined/.test(x[0]))say(S.id,x[0])}
  else{if(b.on)Object.assign(s,b.on);if(b.go)b.go(s);if(b.run||S.code)run(s);chk(i+'do')}
 });
 const p=Py.run(S.py,7,CASES[7].data());console.log(S.id,'py:',p.err?('ERR '+p.line+' '+p.err):p.out.slice(0,6).join(' | ').slice(0,150));if(p.err)bad++;}
console.log('scenes',n,'words',words,'problems',bad);`;
vm.runInContext(src,c);
