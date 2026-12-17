"""Apply the approved entrance presentation to the staged Pages HOME only."""
from pathlib import Path
import base64
import hashlib
import re
import sys

ROOT, ART = map(Path, sys.argv[1:])
data = ROOT.read_bytes().decode("utf-8")
source = ART.read_bytes()
image = re.search(rb'<img\s+src="(data:image/jpeg;base64,[A-Za-z0-9+/=]+)"', source)
expected = "31cad212753515a114c1aabdb7f27d996474af8a2b94862ca7a9ddd14611e62d"
if not image or hashlib.sha256(image[1]).hexdigest() != expected:
    raise SystemExit("A arte da tela de entrada não corresponde ao arquivo aprovado.")
coin = base64.b64decode(image[1].split(b",", 1)[1], validate=True)
if not coin.startswith(b"\xff\xd8\xff") or not coin.endswith(b"\xff\xd9"):
    raise SystemExit("Arte da entrada não é um JPEG válido.")

def once(before, after):
    global data
    # Stage 0 preserves the original line endings as well as the original content.
    newline = "\r\n" if "\r\n" in data else "\n"
    matcher = r"\r?\n".join(map(re.escape, before.split("\n")))
    hits = list(re.finditer(matcher, data))
    if len(hits) != 1:
        raise SystemExit("A HOME mudou; não publicar um login sem revisão: " + before[:95])
    m = hits[0]
    data = data[:m.start()] + after.replace("\n", newline) + data[m.end():]

css = """<style id="crypy-entry-style">
html:not([data-crypy-entry-ready]) body{overflow:hidden;background:#000!important}
html:not([data-crypy-entry-ready]) body>:not(#member-box):not(#crypy-entry-no-js){display:none!important}
html:not([data-crypy-entry-ready]) #member-box{visibility:visible!important}
html:not([data-crypy-entry-ready]) #member-box:not([open]){display:none!important}
.crypy-entry-art,.crypy-entry-welcome{display:none}
html:not([data-crypy-entry-ready]) #member-box[open]{
  position:fixed;inset:0;box-sizing:border-box;margin:0;
  width:100%;max-width:none;height:100%;max-height:none;
  background:#000;color:#edf8f0;border:0;border-radius:0;
  overflow:auto;overscroll-behavior:contain;padding:clamp(16px,5vh,48px) 16px;
  display:flex;align-items:center;flex-direction:column;gap:14px;
}
html:not([data-crypy-entry-ready]) #member-box::backdrop{background:#000}
html:not([data-crypy-entry-ready]) #member-box>form{display:none}
html:not([data-crypy-entry-ready]) .crypy-entry-art{
  display:block;flex:none;width:min(60vw,35vh,310px);aspect-ratio:1;
  object-fit:cover;border-radius:50%;box-shadow:0 0 38px #00ff7860;
}
html:not([data-crypy-entry-ready]) #member-box>h2{
  color:#00ff78;letter-spacing:.2em;font-size:clamp(14px,3.9vw,18px);
  text-align:center;margin:0;overflow-wrap:anywhere;
}
html:not([data-crypy-entry-ready]) .crypy-entry-welcome{
  display:block;margin:0;text-align:center;color:#d5e8da;
}
html:not([data-crypy-entry-ready]) #member-msg{text-align:center;margin:0;max-width:34ch}
html:not([data-crypy-entry-ready]) #member-retry:not([hidden]){display:block!important;visibility:visible!important}
html:not([data-crypy-entry-ready]) #member-google:not(:empty){
  width:min(100%,340px);padding:14px 8px;box-sizing:border-box;
  border:1px solid #00ff78;border-radius:16px;background:#050505;display:grid;justify-items:center;
}
#red-configuration :is(#red-general-settings,#red-page-settings){display:none!important}
#crypy-entry-no-js{position:fixed;inset:0;padding:24px;color:white;background:black;z-index:2147483647}
</style>
<script>if(window.top!==window.self)document.documentElement.setAttribute('data-crypy-entry-ready','');</script>
"""
once("<title>COMEIA WEB3.1</title>", "<title>COMEIA WEB3.1</title>\n"
     '<link rel="preconnect" href="https://baby-site-auth-production.up.railway.app" crossorigin="use-credentials">\n'+css)
once('<dialog id="member-box" aria-labelledby="member-title">',
     '<noscript id="crypy-entry-no-js">Ative o JavaScript para entrar com sua conta Google.</noscript>\n'
     '<dialog id="member-box" aria-labelledby="member-title">')
old='<h2 id="member-title">Conta da Colmeia</h2>'
once(old, '<img class="crypy-entry-art" src="assets/crypy-entry-coin.jpg" alt="" decoding="async">\n'
          +old+'\n<p class="crypy-entry-welcome">Entre com sua conta do Google para acessar a Colmeia.</p>')
once("  let sid='', account=null, expiry, sdk, pending=false;",
     """  const entryRoot=document.documentElement, isEntry=window.top===window.self;
  const title=byId('title');
  let sid=sessionStorage.getItem('crypy_member_session')||'', account=null, expiry, sdk, pending=false, googleLoadAttempts=0;
  function refreshEntry() {
    if(!isEntry) return;
    entryRoot.toggleAttribute('data-crypy-entry-ready', Boolean(account));
    title.textContent=account ? 'Conta da Colmeia' : 'CRYPY-WEB 3.1';
    if(!account && !box.open) box.showModal();
  }
  box.addEventListener('cancel',event=>{if(isEntry && !account)event.preventDefault();});""")
once("    sid=account ? (data.session || sid) : '';", "    sid=account ? (data.session || sid) : '';\n    if(sid)sessionStorage.setItem('crypy_member_session',sid);else sessionStorage.removeItem('crypy_member_session');")
once("    account=data?.member || null;", "    account=data?.member && Number(data.until)>Date.now() ? data.member : null;")
once("    if(account) expiry=setTimeout(()=>{display(null);if(box.open) begin();},Math.max(0,data.until-Date.now()));",
     "    refreshEntry();\n    if(account) expiry=setTimeout(()=>{display(null);if(box.open) begin();},Math.max(0,data.until-Date.now()));")
once("    pending=false;\n    target.replaceChildren();\n    msg.textContent=error instanceof TypeError ? 'Não foi possível conectar ao serviço de login.' : error.message;",
     "    pending=false;\n    target.replaceChildren();\n    msg.textContent='Não foi possível concluir o login. Tente novamente.';")
once("    pending=true; retry.hidden=true; target.replaceChildren();",
     "    const checkingAtEntry=isEntry && !account;\n    pending=true; retry.hidden=true; target.replaceChildren();")
# A rede pode bloquear o SDK sem disparar load/error. Termine a espera e permita nova tentativa.
once("""  function loadGoogle() {
    if(window.google?.accounts?.id) return Promise.resolve();
    if(!sdk) sdk=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://accounts.google.com/gsi/client';
      script.onload=resolve;
      script.onerror=()=>{sdk=null;script.remove();reject(new Error('Não foi possível carregar o Google.'));};
      document.head.appendChild(script);
    });
    return sdk;
  }""", """  function loadGoogle() {
    if(window.google?.accounts?.id) return Promise.resolve();
    if(!sdk) {
      const requestNumber=++googleLoadAttempts;
      sdk=new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='https://accounts.google.com/gsi/client'+(requestNumber>1?'?crypy_retry='+requestNumber:'');
        const timer=setTimeout(()=>fail(),10000);
        function clean() {clearTimeout(timer); script.onload=script.onerror=null;}
        function fail() {clean();script.remove();reject(new Error('google-sdk-unavailable'));}
        script.onload=()=>{if(window.google?.accounts?.id){clean();resolve();}else fail();};
        script.onerror=fail;
        document.head.appendChild(script);
      }).catch(error=>{sdk=null;throw error;});
    }
    return sdk;
  }
  function waitForGoogleButton() {
    const ready=()=>Boolean(target.querySelector('iframe,button,[role="button"]'));
    if(ready())return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const observer=new MutationObserver(()=>{if(ready()){stop();resolve();}});
      const timer=setTimeout(()=>{stop();reject(new Error('google-button-unavailable'));},8000);
      function stop(){clearTimeout(timer);observer.disconnect();}
      observer.observe(target,{childList:true,subtree:true});
    });
  }""")
once("    msg.textContent='Não foi possível concluir o login. Tente novamente.';",
     """    msg.textContent=error?.name==='TimeoutError' || error?.name==='AbortError'
      ? 'O serviço de entrada demorou a responder. Tente novamente.'
      : error?.message==='google-sdk-unavailable' || error?.message==='google-button-unavailable'
        ? 'O botão do Google não carregou. Tente novamente.'
        : 'Não foi possível concluir o login. Tente novamente.';""")
once("        await loadGoogle();", "        msg.textContent='Carregando o botão do Google…';\n        await loadGoogle();")
once("      display(info);\n      if(!account && box.open) {",
     "      display(info);\n      if(checkingAtEntry && account && box.open)box.close();\n      if(!account && box.open) {")
once("            display(await api('google',{credential:response.credential,nonce:info.nonce}));\n            box.close();",
     "            display(await api('google',{credential:response.credential,nonce:info.nonce}));\n            if(!account)throw new Error('Sessão não confirmada.');\n            box.close();")
once("        id.renderButton(target,{theme:'outline',size:'large',text:'signin_with',locale:'pt_BR'});",
     "        id.renderButton(target,{theme:'outline',size:'large',text:'signin_with',locale:'pt_BR',width:Math.min(300,Math.max(200,window.innerWidth-52))});\n        await waitForGoogleButton();\n        msg.textContent='Use sua conta do Google para entrar.';")
once("    try {await api('logout');window.google?.accounts?.id?.disableAutoSelect();display(null);box.close();}",
     "    try {await api('logout');window.google?.accounts?.id?.disableAutoSelect();display(null);if(isEntry)begin();else box.close();}")
once("  begin();\n})();\n</script>\n<div class=\"layout\">",
     "  refreshEntry();\n  begin();\n})();\n</script>\n<div class=\"layout\">")

# Keep native page controls available when the red shortcut is hidden.
once("  function addContext(side,id,label,open){",
     "  function addContext(side,id,label,open){\n    if(side==='red')return false;")

def defer_home_bundles(page, asset_dir):
    """Keep the two self-contained HOME bundles out of the login response."""
    regex = re.compile(r'<script type="module">([\s\S]*?)</script\s*>')
    modules = list(regex.finditer(page))
    # These entry points do not have imports, and their original bytes are preserved.
    targets = ('root', 'root-beev13')
    if len(modules) != len(targets):
        raise SystemExit("Os módulos da HOME mudaram; revisar antes de publicar a entrada.")
    assets = []
    for module, target in zip(modules, targets):
        body = module[1]
        if (len(body) < 500_000 or f'createRoot(document.getElementById("{target}"))' not in body
                or re.search(r'(?m)^\s*(import|export)\s|\bimport\s*\(|\bimport\.meta', body)):
            raise SystemExit(f"O módulo {target} mudou; revisar a publicação da entrada.")
        raw = body.encode('utf-8')
        digest = hashlib.sha256(raw).hexdigest()
        name = f"crypy-home-{target}-{digest[:16]}.js"
        assets.append((name, raw))
    first, second = modules
    loader = """<script type="module" id="crypy-home-bundles">
(() => {
  const entry = document.documentElement;
  const gate = () => window.top !== window.self || entry.hasAttribute('data-crypy-entry-ready');
  let launched = false;
  const observer = new MutationObserver(start);
  async function start() {
    if (launched || !gate()) return;
    launched = true;
    observer.disconnect();
    for (const url of __HOME_ASSETS__) {
      try { await import(url); }
      catch (error) { console.error('Não foi possível carregar um módulo da Colmeia.', error); }
    }
  }
  observer.observe(entry, {attributes:true, attributeFilter:['data-crypy-entry-ready']});
  start();
})();
</script>""".replace('__HOME_ASSETS__', repr(['./assets/' + name for name, _ in assets]))
    for name, raw in assets:
        (asset_dir / name).write_bytes(raw)
    return page[:first.start()] + page[first.end():second.start()] + loader + page[second.end():]

asset = ROOT.parent / "assets/crypy-entry-coin.jpg"
asset.parent.mkdir(parents=True, exist_ok=True)
asset.write_bytes(coin)
data = defer_home_bundles(data, asset.parent)
ROOT.write_bytes(data.encode("utf-8"))
print("Entrada personalizada aplicada à HOME de publicação; arte aprovada conferida.")
