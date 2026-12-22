"""Keep the original HOME panel outside the initial Android response."""
from hashlib import sha256
from html import unescape
from pathlib import Path
import re
import sys

PANEL = re.compile(r'<iframe id="view" name="view" data-view-part="([^"]*)"([^>]*></iframe>)<script>\s*\(\(\) => \{\s*const view = document\.getElementById\(\x27view\x27\);\s*const part = view\.getAttribute\(\x27data-view-part\x27\);\s*view\.removeAttribute\(\x27data-view-part\x27\);\s*view\.srcdoc = part \+ \x27</html>\x27;\s*\}\)\(\);\s*</script>')
LOAD = r"""<style>
#crypy-home-panel-start{display:block;visibility:visible;opacity:1;position:relative;z-index:5;padding:20px 8px;margin:0 auto;width:min(100%,340px);box-sizing:border-box;text-align:center;color:#caf7cf;background:#07130a;font:16px/1.5 system-ui,sans-serif}
#crypy-home-panel-start button{max-width:100%;min-height:44px;padding:8px 12px;color:inherit;background:#111d13;border:1px solid #55c35e;border-radius:12px;font:inherit;overflow-wrap:anywhere}
#crypy-home-panel-start button:focus-visible{outline:2px solid #baffba;outline-offset:3px}
#view[hidden],#crypy-home-panel-start[hidden]{display:none!important}
</style>
<section id="crypy-home-panel-start" aria-label="Painel da Colmeia">
  <button type="button" aria-controls="view">Abrir painel visual</button>
  <p role="status">Painel disponível sob demanda.</p>
</section>
<script>
const crypyHomePanel = (() => {
  const view = document.getElementById('view');
  const intro = document.getElementById('crypy-home-panel-start');
  const button = intro.querySelector('button');
  const status = intro.querySelector('[role=status]');
  const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  let active = true, pending = null, markup;
  function leave() {
    active = false;
    if (pending) { const old = pending; pending = null; old.abort(); }
    button.disabled = false;
    intro.hidden = true;
    view.hidden = false;
  }
  function display() {
    view.removeAttribute('src');
    view.srcdoc = markup;
    intro.hidden = true;
    view.hidden = false;
  }
  async function mount() {
    if (!active || pending) return;
    if (markup) { display(); return; }
    const controller = new AbortController();
    pending = controller;
    button.disabled = true;
    status.textContent = 'Carregando o painel visual…';
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('__PANEL_URL__', {signal: controller.signal});
      if (!response.ok) throw Error('HOME panel response');
      const content = await response.text();
      if (controller.signal.aborted || controller !== pending || !active) return;
      markup = content;
      display();
    } catch {
      if (controller === pending && active) {
        status.textContent = 'O painel não carregou. Tente de novo ou use os menus.';
      }
    } finally {
      clearTimeout(timeout);
      if (controller === pending) { pending = null; button.disabled = false; }
    }
  }
  function reset() {
    leave();
    active = true;
    view.hidden = false;
    view.removeAttribute('src');
    view.removeAttribute('srcdoc');
    view.hidden = true;
    intro.hidden = false;
    status.textContent = 'Painel disponível sob demanda.';
    schedule();
  }
  function schedule() {
    // Zero overlay mode: the 4+ MB visual panel is only requested by a
    // deliberate click. The visible button and the RGB menus remain available.
    if (document.getElementById('crypy-zero-effects-v1')) return;
    const run = () => setTimeout(mount, mobile ? 350 : 0);
    if (document.readyState === 'loading') addEventListener('DOMContentLoaded', run, {once:true});
    else run();
  }
  button.addEventListener('click', mount);
  schedule();
  return {leave, reset};
})();
</script>"""

def prepare(home):
    page = home.read_text(encoding='utf-8')
    [panel] = list(PANEL.finditer(page))
    markup = (unescape(panel[1]) + '</html>').encode('utf-8')
    name = 'home-visual-' + sha256(markup).hexdigest()[:16] + '.txt'
    assert len(markup) > 1_000_000 and markup.startswith(b'<!DOCTYPE html>')
    replacement = '<iframe id="view" name="view" hidden' + panel[2] + LOAD.replace('__PANEL_URL__', './assets/' + name)
    page = page[:panel.start()] + replacement + page[panel.end():]
    for before, after in (
        ("const homeDocument=view.getAttribute('srcdoc');", ""),
        ("function showDestinationNotice(label,description){", "function showDestinationNotice(label,description){\n  crypyHomePanel.leave();"),
        ("view.removeAttribute('src');view.srcdoc=homeDocument;", "crypyHomePanel.reset();"),
        ("view.removeAttribute('srcdoc');view.src=url.href;", "crypyHomePanel.leave();\n    view.removeAttribute('srcdoc');view.src=url.href;"),
    ):
        assert page.count(before) == 1, before
        page = page.replace(before, after, 1)
    assert len(page.encode('utf-8')) < 400_000
    asset = home.parent / 'assets' / name
    asset.parent.mkdir(exist_ok=True)
    asset.write_bytes(markup)
    home.write_text(page, encoding='utf-8')
    print(f'HOME inicial: {home.stat().st_size} bytes. Painel original preservado: {len(markup)} bytes.')

if __name__ == '__main__':
    prepare(Path(sys.argv[1]))
