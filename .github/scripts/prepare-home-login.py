"""Apply the approved entrance presentation to the staged Pages HOME only."""
from pathlib import Path
import base64
import hashlib
import re
import sys

ROOT, ART = map(Path, sys.argv[1:3])
data = ROOT.read_bytes().decode("utf-8")
original = data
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



def account_status(page):
    """Separate verified Google session from a provisioned account; never release balances here."""
    old = "    open.textContent=account ? account.name : 'Entrar';"
    new = """    const awaitingAccount=Boolean(account && (!data?.account || data.account.syncPending===true));
    const accountName=account ? String(account.name || account.displayName || account.given_name || 'Conta').trim() || 'Conta' : 'Entrar';
    open.replaceChildren();
    const pic=typeof account?.picture==='string' && /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(account.picture) ? account.picture : '';
    if(account && pic){const img=document.createElement('img');img.src=pic;img.alt='';img.referrerPolicy='no-referrer';img.style.cssText='width:18px;height:18px;border-radius:50%;vertical-align:-4px;margin-right:5px;object-fit:cover';open.append(img);}
    const label=document.createElement('span');
    label.textContent=accountName;
    label.style.cssText='display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom';
    open.append(label);
    open.dataset.crypyAccount=account ? 'logado' : '';
    open.setAttribute('aria-label',account ? 'Conta de '+accountName : 'Entrar');
    open.title=awaitingAccount ? 'Google confirmado; cadastro e saldo ainda aguardam confirmação' : (account ? accountName : '');
    """
    # Keep the controller's authentication, expiry, redirects, and logout unchanged.
    message = "    msg.textContent=account ? 'Olá, '+account.name+'! Você entrou com o Google.' : 'Use sua conta Google para entrar.';"
    message_new = """    msg.textContent=account ? (awaitingAccount
      ? 'Sua identidade Google foi confirmada. Cadastro e saldo ainda aguardam confirmação do servidor. Não faça operações de saldo enquanto estiver sincronizando.'
      : 'Olá, '+accountName+'! Você entrou com o Google.') : 'Use sua conta Google para entrar.';"""
    if page.count(new.rstrip()) == 1 and page.count(message_new) == 1 and old not in page and message not in page:
        return page
    if page.count(old) != 1 or page.count(message) != 1:
        raise SystemExit('Controlador da conta mudou; rever status antes de publicar.')
    return page.replace(old, new.rstrip(), 1).replace(message, message_new, 1)

def fix_home_evident_errors(page):
    """Auditoria 2026-12-21: título/H1 'COMEIA' e script morto 404 na HOME servida.
    Corrige na fonte geradora (vale para home.html gerado), sem apagar arquivo algum."""
    page = page.replace("COMEIA WEB3.1", "COLMEIA WEB3.1")
    page, removed = re.subn(
        r'<script\b[^>]*\bsrc=["\'][^"\']*baby-chat-widget\.js[^"\']*["\'][^>]*>\s*</script\s*>',
        '', page)
    # Referência dinâmica restante ao mesmo arquivo morto: neutraliza a URL.
    page = page.replace(
        "https://cryptoecrypto.github.io/WEB3.1/dev/baby-chat-widget.js", "about:blank")
    if "baby-chat-widget" in page:
        raise SystemExit("Referência ao script morto baby-chat-widget.js permaneceu na HOME.")
    if "COMEIA WEB3.1" in page:
        raise SystemExit("Título/H1 COMEIA WEB3.1 permaneceu na HOME.")
    print(f"HOME: COLMEIA corrigido; script morto removido ({removed} tag).")
    return account_status(page)


def apply_official_favicon(page):
    """Avatar oficial sem mascara (Sensei 2026-12-22): favicon/apple-touch
    da HOME gerada e da entrada apontam para o icone oficial v75/v76.
    Substitui qualquer link de icone antigo, sem apagar arquivo algum."""
    page = re.sub(r'<link\b[^>]*\brel=["\'](?:shortcut icon|icon|apple-touch-icon)["\'][^>]*>\s*', '', page, flags=re.I)
    links = ('<link rel="icon" type="image/svg+xml" '
             'href="/web3.1/CRYPY-13-CHATBOOTS/app/icon-192.svg?v=20261222-v76-oficial">\n'
             '<link rel="apple-touch-icon" '
             'href="/web3.1/CRYPY-13-CHATBOOTS/app/icon-180.svg?v=20261222-v76-oficial">\n')
    if '</head>' not in page:
        raise SystemExit("HOME sem </head> para o favicon oficial do BABY.")
    return page.replace('</head>', links + '</head>', 1)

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
once("<title>COMEIA WEB3.1</title>", "<title>COLMEIA WEB3.1</title>\n"
     '<link rel="preconnect" href="https://crypy-baby-reserve.onrender.com" crossorigin="use-credentials">\n'+css)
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
# Nonce assinado (2026-12-22): renova a entrada sozinho antes de expirar,
# para pagina aberta nao prender o usuario no "Entrada expirada".
once("        await waitForGoogleButton();\n        msg.textContent='Use sua conta do Google para entrar.';",
     """        await waitForGoogleButton();
        msg.textContent='Use sua conta do Google para entrar.';
        clearTimeout(window.__crypyNonceTimer);
        window.__crypyNonceTimer=setTimeout(()=>{if(!account && box.open) begin();},
          Math.max(60000,(Number(info.nonceUntil)||Date.now()+25*60000)-Date.now()-60000));""")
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

# Independent entry reuses the verified Google controller without any HOME runtime.
def add_simple_entry(page, root):
    marker = '<dialog id="member-box"'
    start = page.index(marker)
    end = page.index('</dialog>', start) + len('</dialog>')
    script_start = page.index('<script>', end)
    script_end = page.index('</script>', script_start) + len('</script>')
    if page[end:script_start].strip():
        raise SystemExit("Não foi possível isolar o controlador de entrada.")
    form = page[start:end]
    controller = account_status(page[script_start:script_end].replace("\r\n", "\n"))
    def checked(original, before, after):
        if original.count(before) != 1:
            raise SystemExit("Revisar entrada simples: " + before)
        return original.replace(before, after, 1)
    # Storage may be disabled by the browser. The server still validates every session.
    controller = checked(controller, "let sid=sessionStorage.getItem('crypy_member_session')||''",
    """let savedSession='';
  try {savedSession=localStorage.getItem('crypy-baby-session-v1')||localStorage.getItem('crypy_member_session')||sessionStorage.getItem('crypy_member_session')||'';} catch {}
  let sid=savedSession""")
    controller = checked(controller,
        "if(sid)sessionStorage.setItem('crypy_member_session',sid);else sessionStorage.removeItem('crypy_member_session');",
        "try {if(sid){localStorage.setItem('crypy_member_session',sid);localStorage.setItem('crypy-baby-session-v1',sid);sessionStorage.setItem('crypy_member_session',sid);}else{localStorage.removeItem('crypy_member_session');localStorage.removeItem('crypy-baby-session-v1');sessionStorage.removeItem('crypy_member_session');}} catch {}")
    controller = checked(controller, "const headers={'Content-Type':'application/json'};",
        "const headers={'Content-Type':'application/json','X-Crypy-Device':__DEV__};".replace('__DEV__', "(()=>{try{let d=localStorage.getItem('crypy-device-id-v1');if(!d){d=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));localStorage.setItem('crypy-device-id-v1',d);}return d;}catch{return '';}})()"))
    controller = checked(controller,
        "https://baby-site-auth-production.up.railway.app/api/member/",
        "https://crypy-baby-reserve.onrender.com/api/member/")
    compact = checked(form,
        '<img class="crypy-entry-art" src="assets/crypy-entry-coin.jpg" alt="" decoding="async">',
        '<img class="crypy-entry-art" src="assets/crypy-entry-coin.jpg" alt="CRYPY COIN" decoding="async">')
    compact = checked(compact, 'Entre com sua conta do Google para acessar a Colmeia.',
        'Use sua conta do Google para entrar na Colmeia.')
    compact_script = checked(controller, '    refreshEntry();\n    if(account) expiry=',
        """    if(account && isEntry) {
      msg.textContent=awaitingAccount ? 'Google confirmado. Cadastro ainda sincronizando…' : 'Conta confirmada. Abrindo a Colmeia…';
      window.location.replace('./home.html');
      return;
    }
    refreshEntry();
    if(account) expiry=""")
    # The standalone can never be embedded as a sign-in prompt.
    compact_script = checked(compact_script, '  const title=byId(\'title\');',
        "  if(!isEntry) return;\n  const title=byId('title');")
    compact_script = checked(compact_script, 'if(checkingAtEntry && account && box.open)box.close();',
        'if(checkingAtEntry && account)return;')
    compact_script = checked(compact_script, "            if(!account)throw new Error('Sessão não confirmada.');\n            box.close();",
        "            if(!account)throw new Error('Sessão não confirmada.');")
    # Use the browser-mediated account chooser where supported instead of relying on a popup.
    compact_script = checked(compact_script, "pending=false, googleLoadAttempts=0;",
        "pending=false, googleLoadAttempts=0, loginAttempt=0, googleWait;")
    compact_script = checked(compact_script, "    const checkingAtEntry=isEntry && !account;",
        "    const attempt=++loginAttempt;\n    clearTimeout(googleWait);\n    const checkingAtEntry=isEntry && !account;")
    compact_script = checked(compact_script,
        "        id.initialize({client_id:info.clientId,nonce:info.nonce,auto_select:false,callback:async response=>{\n          if(pending || !box.open) return;",
        """        id.initialize({client_id:info.clientId,nonce:info.nonce,auto_select:false,
          use_fedcm_for_button:true,button_auto_select:false,callback:async response=>{
          if(attempt!==loginAttempt || pending || !box.open) return;
          clearTimeout(googleWait);
          retry.hidden=true;""")
    compact_script = checked(compact_script,
        "width:Math.min(300,Math.max(200,window.innerWidth-52))});",
        """width:Math.min(300,Math.max(200,window.innerWidth-52)),
          click_listener:()=>{
            clearTimeout(googleWait);
            msg.textContent='Conclua a seleção da conta na tela do Google.';
            googleWait=setTimeout(()=>{
              if(attempt!==loginAttempt || account || pending) return;
              msg.textContent='Se o Google ficou em branco, volte a esta aba e tente novamente.';
              retry.hidden=false;
            },20000);
          }});""")
    compact_script = checked(compact_script, "signal:AbortSignal.timeout(15000)",
        "signal:aborter.signal")
    compact_script = checked(compact_script,
        "    const res=await fetch('https://crypy-baby-reserve.onrender.com/api/member/'+path,{",
        """    const aborter=new AbortController();
    const requestTimer=setTimeout(()=>aborter.abort(),15000);
    try {
    const res=await fetch('https://crypy-baby-reserve.onrender.com/api/member/'+path,{""")
    compact_script = checked(compact_script, "    return result;\n  }",
        "    return result;\n    } finally {clearTimeout(requestTimer);}\n  }")
    # Generated HOME and standalone entry share the same mobile detection.
    # The standalone route hosts Google at top level; desktop is unchanged.
    compact_script = checked(compact_script, "  function refreshEntry() {",
        """  const mobileAuth=matchMedia('(pointer: coarse) and (max-width: 950px), (pointer: coarse) and (max-device-width: 950px)').matches;
  let verifyingMobile=false;
  if(mobileAuth)addEventListener('pageshow', event=>{if(event.persisted)location.reload();});
  function refreshEntry() {""")
    compact_script = checked(compact_script,
        "          if(attempt!==loginAttempt || pending || !box.open) return;",
        """          if(attempt!==loginAttempt || verifyingMobile || !box.open) return;
          verifyingMobile=true;""")
    compact_script = checked(compact_script,
        "            display(await api('google',{credential:response.credential,nonce:info.nonce}));",
        """            const confirmed=await api('google',{credential:response.credential,nonce:info.nonce});
            if(mobileAuth && confirmed?.member) {
              let stored=false;
              try {
                if(confirmed.session) {
                  localStorage.setItem('crypy_member_session',confirmed.session);
                  localStorage.setItem('crypy-baby-session-v1',confirmed.session);
                  sessionStorage.setItem('crypy_member_session',confirmed.session);
                  stored=localStorage.getItem('crypy_member_session')===confirmed.session;
                }
              } catch {}
              // If Web Storage is blocked, check that the next page can restore
              // the session through the cookie before leaving the login page.
              if(!stored) {
                const cookieSession=await api('session');
                if(cookieSession?.member?.id!==confirmed.member.id || !cookieSession?.member)
                  throw new Error('mobile-storage-unavailable');
              }
            }
            display(confirmed);""")
    compact_script = checked(compact_script,
        "          finally {pending=false;}",
        "          finally {pending=false;verifyingMobile=false;}")
    compact_script = checked(compact_script,
        "    if(pending) return;",
        "    if(pending || verifyingMobile) return;")
    compact_script = checked(compact_script,
        "        msg.textContent='Use sua conta do Google para entrar.';",
        "        if(!verifyingMobile && !account)msg.textContent='Use sua conta do Google para entrar.';")
    compact_script = checked(compact_script,
        "        : 'Não foi possível concluir o login. Tente novamente.';",
        """        : error?.message==='mobile-storage-unavailable'
          ? 'O navegador não manteve a sessão. Abra a Colmeia diretamente no Chrome e tente novamente.'
          : 'Não foi possível concluir o login. Tente novamente.';""")
    compact_script = checked(compact_script, "  refreshEntry();\n  begin();\n})();",
        """  refreshEntry();
  if(mobileAuth && new URLSearchParams(location.search).get('saida')==='1') {
    msg.textContent='Para acessar a Colmeia novamente, escolha Entrar.';
    retry.textContent='Entrar';
    retry.hidden=false;
    retry.onclick=()=>{
      retry.textContent='Tentar novamente';
      retry.onclick=begin;
      history.replaceState(null,'',location.pathname);
      begin();
    };
  } else begin();
})();""")
    shell = """<!doctype html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="google-adsense-account" content="ca-pub-4793350104456743">
<title>Entrar na Colmeia WEB3.1</title>
<link rel="icon" type="image/svg+xml" href="/web3.1/CRYPY-13-CHATBOOTS/app/icon-192.svg?v=20261222-v76-oficial">
<link rel="apple-touch-icon" href="/web3.1/CRYPY-13-CHATBOOTS/app/icon-180.svg?v=20261222-v76-oficial">
<link rel="preconnect" href="https://accounts.google.com">
<link rel="preconnect" href="https://crypy-baby-reserve.onrender.com" crossorigin="use-credentials">
<style>
:root{color-scheme:dark;background:#101310;color:#f3f7f2;font:16px/1.5 system-ui,sans-serif}
body{margin:0;background:#000} .crypy-entry-art{display:block;width:min(62vw,32vh,340px);aspect-ratio:1;object-fit:cover;border-radius:50%;margin:0 auto 18px;box-shadow:0 0 60px #00ff7888} dialog{background:#000;color:inherit;border:0;width:min(420px,calc(100% - 48px));padding:24px;margin:auto;box-sizing:border-box}
dialog::backdrop{background:#000}dialog form{display:none}h2{color:#e4f8e3;margin:0}
#member-msg{min-height:3em}button:not([hidden]){font:inherit;padding:8px 14px;cursor:pointer}
#member-google{min-height:44px}#member-retry{margin-top:12px}
</style></head><body>
<button id="member-open" type="button" hidden>Entrar</button>
<noscript>Ative o JavaScript para entrar com sua conta do Google.</noscript>
""" + compact + compact_script + "</body></html>\n"
    root.with_name("entrada.html").write_text(shell, encoding="utf-8")
    form = checked(form, '</dialog>',
        '<a class="crypy-entry-fallback" href="./entrada.html">Usar a tela de entrada simples</a>\n</dialog>')
    page = page[:start] + form + page[end:script_start] + controller + page[script_end:]
    css = """<style id="crypy-entry-fallback-style">
.crypy-entry-fallback{display:none}
html:not([data-crypy-entry-ready]) .crypy-entry-fallback{display:block;color:#c0e6bf;text-decoration:underline}
</style>"""
    match = re.search(r'</head>\s*<body>', page)
    if not match:
        raise SystemExit('Cabeçalho da HOME não encontrado.')
    return page[:match.start()] + css + page[match.start():]

if '--standalone' in sys.argv[3:]:
    # Keep index.html public as requested; publish only a standalone Google entry.
    asset = ROOT.parent / "assets/crypy-entry-coin.jpg"
    asset.parent.mkdir(parents=True, exist_ok=True)
    asset.write_bytes(coin)
    add_simple_entry(data, ROOT)
    data = fix_home_evident_errors(original)
    once('  let sid=\'\', account=null, expiry, sdk, pending=false;',
         """  let storedSession='';
  try {storedSession=localStorage.getItem('crypy-baby-session-v1')||localStorage.getItem('crypy_member_session')||sessionStorage.getItem('crypy_member_session')||'';} catch {}
  let sid=storedSession, account=null, expiry, sdk, pending=false;""")
    once("    account=data?.member || null;", "    account=data?.member && Number(data.until)>Date.now() ? data.member : null;")
    once("    sid=account ? (data.session || sid) : '';",
         "    sid=account ? (data.session || sid) : '';\n    try {if(sid){localStorage.setItem('crypy_member_session',sid);localStorage.setItem('crypy-baby-session-v1',sid);sessionStorage.setItem('crypy_member_session',sid);}else{localStorage.removeItem('crypy_member_session');localStorage.removeItem('crypy-baby-session-v1');sessionStorage.removeItem('crypy_member_session');}} catch {}")
    once("  let sid=storedSession, account=null, expiry, sdk, pending=false;",
         """  let sid=storedSession, account=null, expiry, sdk, pending=false;
  const mobileAuth=matchMedia('(pointer: coarse) and (max-width: 950px), (pointer: coarse) and (max-device-width: 950px)').matches;
  if(mobileAuth)addEventListener('pageshow', event=>{if(event.persisted)location.reload();});""")
    once("    const res=await fetch('https://baby-site-auth-production.up.railway.app/api/member/'+path,{",
         """    const aborter=mobileAuth ? new AbortController() : null;
    const requestTimer=aborter ? setTimeout(()=>aborter.abort(),15000) : null;
    try {
    const res=await fetch('https://crypy-baby-reserve.onrender.com/api/member/'+path,{""")
    once("signal:AbortSignal.timeout(15000)",
         "signal:aborter ? aborter.signal : AbortSignal.timeout(15000)")
    once("    return result;\n  }",
         "    return result;\n    } finally {if(requestTimer!==null)clearTimeout(requestTimer);}\n  }")
    once("  async function api(path, data={}) {\n    const headers={'Content-Type':'application/json'};\n    if(sid) headers['X-Portal-Session']=sid;\n    const aborter=mobileAuth ? new AbortController() : null;",
         """  async function api(path, data={}, mode='regular') {
    const headers={'Content-Type':'application/json','X-Crypy-Device':(()=>{try{let d=localStorage.getItem('crypy-device-id-v1');if(!d){d=(crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random().toString(16).slice(2));localStorage.setItem('crypy-device-id-v1',d);}return d;}catch{return '';}})()};
    if(sid && mode!=='cookie') headers['X-Portal-Session']=sid;
    const aborter=mobileAuth ? new AbortController() : null;""")
    # This original line occurs once in the staged HOME.
    once("method:'POST',credentials:'include',cache:'no-store',headers,body:JSON.stringify(data),signal:aborter ? aborter.signal : AbortSignal.timeout(15000)",
         "method:'POST',credentials:mode==='header'?'omit':'include',cache:'no-store',headers,body:JSON.stringify(data),signal:aborter ? aborter.signal : AbortSignal.timeout(15000)")
    once("  open.onclick=()=>{box.showModal();begin();};",
         """  // Sensei 2027-01-01: visualizar a Colmeia sem login; mexer so logado.
  // Chat segue ninguem sem login (portao proprio). Criador nunca fora:
  // falha de rede na conferencia nao apaga sessao nem tranca a vista.
  let sessionCheck=null;
  function checkSession(){
    if(!sessionCheck)sessionCheck=(async()=>{
      // Backend acordando/rede oscilando nao pode deixar o botao em
      // "Entrar" sem nome: tenta de novo com espera curta, sem apagar
      // a sessao salva e sem trancar a vista da Colmeia.
      for(let attempt=0;attempt<3;attempt++){
        try{
          const info=await api('session');
          display(info);
          if(account || !sid)break;
        }catch{}
        if(attempt<2)await new Promise(resolve=>setTimeout(resolve,attempt?4000:1500));
      }
    })().finally(()=>{sessionCheck=null;});
    return sessionCheck;
  }
  addEventListener('pageshow',()=>{if(!account)checkSession();});
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible' && !account)checkSession();
  });
  document.addEventListener('click',async event=>{
    const target=event.target instanceof Element ? event.target : event.target?.parentElement;
    if(account || !target || target.closest('#member-open,#member-box'))return;
    event.preventDefault();event.stopPropagation();
    await checkSession();
    if(account){const control=target.closest('button,a,[role=button],summary') || target; if(control.isConnected && typeof control.click==='function')control.click();return;}
    if(mobileAuth){location.assign('./entrada.html');return;}
    if(!box.open)box.showModal();begin();
  },true);
  open.onclick=()=>{
    if(mobileAuth && !account){location.assign('./entrada.html');return;}
    box.showModal();
    if(!mobileAuth)begin();
  };
  checkSession();""")
    once("    try {await api('logout');window.google?.accounts?.id?.disableAutoSelect();display(null);box.close();}",
         """    if(mobileAuth){
      if(pending){logout.disabled=false;return;}
      pending=true;
      msg.textContent='Saindo da Colmeia…';
      try {
        // The server gives priority to the session header over the cookie.
        // Revoke the cookie first, then the tab's token, without mixing them.
        const localSession=sid;
        const cookieResult=await api('logout',{},'cookie');
        if(cookieResult?.ok!==true)throw new Error('logout-not-confirmed');
        if(localSession) {
          const tabResult=await api('logout',{},'header');
          if(tabResult?.ok!==true)throw new Error('logout-not-confirmed');
        }
        // Optional Google cleanup must never prevent local/server logout.
        try {window.google?.accounts?.id?.disableAutoSelect();} catch {}
        display(null);
        location.replace('./entrada.html?saida=1');
      } catch {
        msg.textContent='Não foi possível confirmar a saída. Toque em Sair para tentar novamente.';
      } finally {pending=false;logout.disabled=false;}
      return;
    }
    try {await api('logout');window.google?.accounts?.id?.disableAutoSelect();display(null);box.close();}""")
    start = data.index('<dialog id="member-box"')
    end = data.index('</dialog>', start)
    data = data[:end] + '<p><a href="./entrada.html">Usar a tela de entrada simples</a></p>\n' + data[end:]
    # BABY flutuante na HOME (index.html gerado -> home.html): animado,
    # móvel com posição salva; clique abre o chatbot. Idempotente.
    floating = ('<script src="/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas" '
                'data-anim-base="/web3.1/CRYPY-13-CHATBOOTS/baby-anim/" '
                'data-chat-url="/web3.1/CRYPY-13-CHATBOOTS/chat-baby-muse.html" defer></script>')
    natal = '<script src="/web3.1/assets/js/crypy-natal.js?v=20261221-v40" defer></script>'
    installer = '<script src="/web3.1/assets/js/baby-app-installer.js?v=20261221-v49-home-viva" defer></script>'
    # Sensei 2026-12-21: Natal sem frase — cache novo fura o script antigo.
    data = data.replace('/web3.1/assets/js/crypy-natal.js"', '/web3.1/assets/js/crypy-natal.js?v=20261221-v40"')
    # Ícone flutuante sem doente/fome (v54) precisa furar o cache antigo.
    data = data.replace('/web3.1/assets/js/baby-floating-icon.js"', '/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas"')
    data = data.replace('/web3.1/assets/js/baby-floating-icon.js?v=20261221-v43"', '/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas"')
    if 'crypy-natal.js' not in data and '</body>' in data:
        data = data.replace('</body>', natal + '\n</body>', 1)
    if 'baby-floating-icon.js' not in data:
        if '</body>' not in data:
            raise SystemExit('HOME sem </body> para o ícone flutuante do BABY.')
        data = data.replace('</body>', floating + '\n</body>', 1)
    # Instalador do app dentro dos menus da HOME (Android/iPhone).
    data = data.replace('/web3.1/assets/js/baby-app-installer.js"', '/web3.1/assets/js/baby-app-installer.js?v=20261221-v49-home-viva"')
    data = data.replace('/web3.1/assets/js/baby-app-installer.js?v=20261221-v44"',
                        '/web3.1/assets/js/baby-app-installer.js?v=20261221-v49-home-viva"')
    data = data.replace('/web3.1/assets/js/baby-floating-icon.js?v=20261221-v45-37"',
                        '/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas"')
    data = data.replace('/web3.1/assets/js/baby-floating-icon.js?v=20261221-v48-mobile-leve"',
                        '/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas"')
    data = data.replace('/web3.1/assets/js/baby-floating-icon.js?v=20261221-v49-home-viva"',
                        '/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas"')
    data = data.replace('/web3.1/assets/js/baby-floating-icon.js?v=20261221-v50-natal"',
                        '/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas"')
    data = data.replace('/web3.1/assets/js/baby-floating-icon.js?v=20261221-v53-avatar-sincronizado"',
                        '/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas"')
    # Sem câmera lenta (v58, Sensei 20:57): fura o cache do loop lento v56.
    data = data.replace('/web3.1/assets/js/baby-floating-icon.js?v=20261221-v56-loop-lento-transicao"',
                        '/web3.1/assets/js/baby-floating-icon.js?v=20261221-v59-animacoes-vivas"')
    if 'baby-app-installer.js' not in data:
        if '</body>' not in data:
            raise SystemExit('HOME sem </body> para o instalador do app do BABY.')
        data = data.replace('</body>', installer + '\n</body>', 1)
    data = apply_official_favicon(data)
    ROOT.write_bytes(data.encode('utf-8'))
    print('Entrada simples publicada sem bloquear a abertura da HOME original.')
    sys.exit(0)

asset = ROOT.parent / "assets/crypy-entry-coin.jpg"
asset.parent.mkdir(parents=True, exist_ok=True)
asset.write_bytes(coin)
data = fix_home_evident_errors(data)
data = defer_home_bundles(data, asset.parent)
data = add_simple_entry(data, ROOT)
data = apply_official_favicon(data)
ROOT.write_bytes(data.encode("utf-8"))
print("Entrada personalizada aplicada à HOME de publicação; arte aprovada conferida.")
