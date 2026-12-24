const fs=require('fs'),vm=require('vm');const c=vm.createContext({console,Math});for(const f of['kit','python'])vm.runInContext(fs.readFileSync(__dirname+'/../../show-your-working/game/'+f+'.js','utf8'),c);
const {spawnSync}=require('child_process');
const T=[`a=[100,100,100,100,400]\nprint(sum(a)/len(a))\nm=sum(a)/len(a)\nt=0\nfor x in a:\n    t += (x-m)**2\nprint((t/len(a))**0.5)`,
`def f(x, y):\n    if x > y:\n        return x - y\n    elif x == y:\n        return 0\n    else:\n        return -1\nprint(f(3,1), f(1,1), f(0,5))\nprint(-2**2, 2**-1, 7//2, -7//2, -7%3, 10/4)`,
`xs=[x*x for x in range(6) if x%2==0]\nprint(xs, xs[-1], xs[1:], len(xs))\ni=0\nwhile True:\n    i+=1\n    if i==3:\n        continue\n    if i>5:\n        break\nprint(i, not False, 1<2<3, True and 0 or 5)`,
`print(f"avg {3.14159:.2f} and {1234567:,}")\nprint(round(2.675,1), sorted([3,1,2]), max([1,9,3]), min(4,2))\nb=[1,2]\nb.append(3)\nfor i, v in enumerate(b):\n    print(i, v)\nprint([1]*3, "a"+"b", 0.1+0.2, 1e-7 if 0 else 3)`,
`import math\nprint(math.sqrt(16), round(math.exp(1),4))\nx = 5 if 3 > 2 else 6\nprint(x)\nprint([1,2]==[1,2], 3 in [1,3])`];
let bad=0;for(const s of T){const r=vm.runInContext('Py.run('+JSON.stringify(s)+')',c);const p=spawnSync('python3',['-I','-c',s],{encoding:'utf8'}).stdout.trim();const m=r.out.join('\n');const norm=t=>t.replace(/(\d+)\.0\b/g,'$1');if(norm(m)!==norm(p)){bad++;console.log('DIFF\n'+m+'\n--real--\n'+p,r.err)}}
console.log('python diffs',bad);
for(const s of['a = ?','for x in [1,2]\n    print(x)','print(avg)','if 1:\nprint(2)','x=[1,2]\nprint(x[5])','print(sum(5))','while True:\n    x=1','print((1+2)','y = 1 +'])console.log(vm.runInContext('(r=>r.line+": "+r.err)(Py.run('+JSON.stringify(s)+'))',c));
console.log(vm.runInContext('[K.option("call",100,100,.25,.5),K.tree(100,100,.25,.5,50),K.option("put",100,90,.3,.5),K.inv(.05),K.fit([-1,0,1],[1,0,1],2)(.5)].join()',c));
