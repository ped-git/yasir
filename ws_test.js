const { spawn } = require('child_process');
const PORT = 9363, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/gp6', '--disable-gpu',
     '--no-sandbox', '--window-size=2200,1400', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
  process.on('exit', () => { try { chrome.kill('SIGKILL'); } catch (e) {} });
  let v = null; for (let i = 0; i < 50 && !v; i++) { await sleep(300); try { v = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); } catch (e) {} }
  const tab = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const replies = new Map(); let id = 0;
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && replies.has(m.id)) { const h = replies.get(m.id); replies.delete(m.id); m.error ? h.reject(new Error('x')) : h.resolve(m.result); } };
  const call = (met, par = {}) => new Promise((res, rej) => { replies.set(++id, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id, method: met, params: par })); });
  const evl = async (x) => { const r = await call('Runtime.evaluate', { expression: x, returnByValue: true }); if (r.exceptionDetails) throw new Error('jserr'); return r.result.value; };
  await call('Page.enable'); await call('Runtime.enable');
  const P = ["(function(T,F0){",
  " var mm=function(v){var m=String(v).match(/^(-?[0-9.]+)mm$/);return m?parseFloat(m[1]):null;};",
  " var HP=['width','margin-left','margin-right','text-indent','left','right','padding-left','padding-right'];var items=[];",
  " for(var s=0;s<document.styleSheets.length;s++){var rules;try{rules=document.styleSheets[s].cssRules}catch(e){continue}",
  "  for(var r=0;rules&&r<rules.length;r++){var ru=rules[r];if(!ru.style)continue;for(var p=0;p<8;p++){var n=mm(ru.style.getPropertyValue(HP[p]));if(n===null||Math.abs(n)<0.05)continue;items.push({o:ru.style,prop:HP[p],base:n});}}}",
  " var els=document.body.querySelectorAll('[style]');for(var i=0;i<els.length;i++){for(var q=0;q<8;q++){var n2=mm(els[i].style.getPropertyValue(HP[q]));if(n2===null||Math.abs(n2)<0.05)continue;items.push({o:els[i].style,prop:HP[q],base:n2});}}",
  " function bp(el){var p=[],n=el;while(n&&n.tagName!=='BODY'){var par=n.parentNode;if(!par)break;p.unshift(n.tagName.toLowerCase()+'['+Array.prototype.indexOf.call(par.children,n)+']');n=par;}return p.join('/');}",
  " function errAt(f,ws){for(var i=0;i<items.length;i++){items[i].o.setProperty(items[i].prop,(items[i].base*f)+'mm');}",
  "  document.body.style.wordSpacing=(ws>0?(ws+'mm'):(ws*3.7795+'px'));",
  "  document.body.getBoundingClientRect();",
  "  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null,false),node,t={},e=0,seen={},exact=0,nb=0;",
  "  while((node=w.nextNode())){var txt=(node.nodeValue||'').replace(/[\\s\\u00a0\\u200c]/g,'');if(!/[\\u0621-\\u064A\\u0671-\\u06D3]/.test(txt))continue;",
  "   var rg=document.createRange();rg.selectNodeContents(node);var R=rg.getClientRects(),tops={};for(var k=0;k<R.length;k++){if(R[k].width<0.5)continue;tops[Math.round(R[k].top)]=1;}if(!Object.keys(tops).length)continue;",
  "   var b=bp(node.parentElement);seen[b]=(seen[b]||0)+1;t[b+'#'+(seen[b]-1)]=Object.keys(tops).length;}",
  "  for(var kk in T){nb++;if(t[kk]===undefined){e+=3;continue;}var d=Math.abs(T[kk]-t[kk]);e+=d;if(d===0)exact++;}",
  "  document.body.style.wordSpacing='';return JSON.stringify({e:e,exact:exact,nb:nb});})",
  " })"];
  for (const t of [[2,1.8],[3,1.71],[7,null],[36,null]]) {
    await call('Page.navigate', { url: `http://127.0.0.1:8777/Surah/${String(t[0]).padStart(3,'0')}_` + (await evl('1')).constructor.name ? '' : '' });
  }
  console.log('placeholder');
  ws.close(); chrome.kill('SIGKILL'); process.exit(0);
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
