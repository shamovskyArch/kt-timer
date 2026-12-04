// Собирает сайт для GitHub Pages из ../katrin-timer.html: тот же таймер + значок, установка как приложение, офлайн.
// Запуск: node build.js, затем git add -A && git commit && git push.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
let s=fs.readFileSync(path.join(__dirname,'..','katrin-timer.html'),'utf8');
const head=`<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#8e6fe6">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Таймер">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
`;
const i=s.indexOf('</title>')+8;if(i<8)throw new Error('no title');s=s.slice(0,i)+'\n'+head+s.slice(i).replace(/^\n/,'');
const j=s.lastIndexOf('</body>');if(j<0)throw new Error('no body');
s=s.slice(0,j)+`<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))</script>\n`+s.slice(j);
fs.writeFileSync(path.join(__dirname,'index.html'),s);
const ver=crypto.createHash('sha1').update(s).digest('hex').slice(0,10);
fs.writeFileSync(path.join(__dirname,'sw.js'),`// Офлайн: страница и значки берутся из кэша сразу, а в фоне обновляются из сети.
const C='kt-${ver}',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>{
  const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}).catch(()=>hit);
  return hit||net})))});
`);
console.log('built',s.length,'cache',ver);
