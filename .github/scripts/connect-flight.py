from pathlib import Path
import re
import sys

base = Path(sys.argv[1])
runtime = """(() => {
 if (window.CRYPY_FLIGHT) return;
 let profile=null, busy=false, timer, validUntil=0, scale=1;
 Object.defineProperty(window,'CRYPY_FLIGHT',{value:Object.freeze({
   get scale(){return scale}, get profile(){return profile}
 })});
 async function sync(){
   clearTimeout(timer);
   if (busy || document.hidden) return;
   busy=true;
   const ac=new AbortController(), stop=setTimeout(()=>ac.abort(),8000);
   try {
     const res=await fetch('https://baby-site-auth-production.up.railway.app/api/hive/shared-brain/flight',
       {credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:ac.signal});
     if(!res.ok) throw Error();
     const p=await res.json();
     if(p.schema!=='crypy.flight.v1'||!Number.isSafeInteger(p.revision)||p.revision<1||
        p.revision<(profile?.revision||0)||!Number.isInteger(p.speed)||p.speed<25||p.speed>175)throw Error();
     profile=Object.freeze({revision:p.revision,speed:p.speed});
     scale=1+(p.speed-100)/750;
     validUntil=Date.now()+180000;
     document.documentElement.dataset.crypyFlight=String(p.revision);
     window.dispatchEvent(new CustomEvent('crypy:flight',{detail:profile}));
   } catch { if(Date.now()>=validUntil){profile=null;scale=1;delete document.documentElement.dataset.crypyFlight} }
   finally {clearTimeout(stop);busy=false;if(!document.hidden)timer=setTimeout(sync,60000+Math.random()*5000)}
 }
 document.addEventListener('visibilitychange',sync);
 sync();
})();"""
tag = '<script data-crypy-flight="1">' + runtime + '</script>'
scale = '(window.CRYPY_FLIGHT?.scale||1)'
rules = {
    'GRUPO7.html': ('requestAnimationFrame(frame); t+=0.015;', 'requestAnimationFrame(frame); t+=0.015*'+scale+';'),
    'GRUPO8.html': ('requestAnimationFrame(frame); t+=0.015;', 'requestAnimationFrame(frame); t+=0.015*'+scale+';'),
    'GRUPO10.html': ('requestAnimationFrame(frame); t+=0.02;', 'requestAnimationFrame(frame); t+=0.02*'+scale+';'),
    'GRUPO11.html': ('p.x+=p.vx; p.y+=p.vy;', 'p.x+=p.vx*'+scale+'; p.y+=p.vy*'+scale+';'),
    'GRUPO12.html': ('ctx.arc(x,y,1.8+Math.random()*1.8,0,7)', 'ctx.arc(x,y,(1.8+Math.random()*1.8)*'+scale+',0,7)'),
    'GRUPO13.html': ('requestAnimationFrame(animBg); t+=0.015;', 'requestAnimationFrame(animBg); t+=0.015*'+scale+';'),
    'GRUPO4.html': ('let E=N?a.speed*2.1:a.speed,', 'let E=(N?a.speed*2.1:a.speed)*'+scale+','),
}
for path in base.rglob('*.html'):
    if path.is_symlink() or not path.is_file(): continue
    rel = path.relative_to(base)
    flight_target = ('BEE-GRUPOS' in rel.parts or 'CRYPY-BEE' in rel.parts or
                     re.fullmatch(r'GRUPO[0-9].*\.html', path.name) or str(rel) == 'home.html')
    connectivity_target = flight_target or any('CHATBOOT' in part.upper() or 'CHATBOT' in part.upper() for part in rel.parts[:-1])
    if not connectivity_target: continue
    raw = path.read_bytes()
    if b'</head>' not in raw: continue
    if b'/CRYPY-5G/crypy-5g-client.js' not in raw:
        raw = raw.replace(b'</head>', b'<script defer src="/web3.1/CRYPY-5G/crypy-5g-client.js?v=2" data-crypy-connectivity="1"></script></head>', 1)
        path.write_bytes(raw)
        print('connectivity', rel)
    if not flight_target or b'data-crypy-flight=' in raw: continue
    mode = 'receive'
    if path.name in rules:
        old, new = (v.encode() for v in rules[path.name])
        if raw.count(old)==1:
            raw = raw.replace(old,new,1)
            mode = 'apply'
    path.write_bytes(raw.replace(b'</head>',tag.encode()+b'</head>',1))
    print('flight', mode, rel)
