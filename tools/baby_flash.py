"""Local BABY bulletin. Run once per scheduler tick, never on the chat server.
Python 3.12, CPU PyTorch 2.6 + torchaudio 2.6, chatterbox-tts==0.1.7, setuptools<81, num2words==0.5.14.
Needs FFmpeg with drawtext/libx264 and DejaVu Sans Bold. Run from WEB3.1 checkout.
python baby_flash.py path/to/CRYPY-13-CHATBOOTS/baby-flash
Optional local covers: <output>/covers/<sha256-of-link>.png. No external image requests.
"""
import argparse, datetime as dt, hashlib, json, os, pathlib, subprocess, tempfile, textwrap, urllib.request, wave
import base64, functools, re
VOICE = 'baby-voice-chatterbox-cache-v1'
BANK = pathlib.Path(__file__).resolve().parents[1]/'web3.1/CRYPY-13-CHATBOOTS/baby-voice/oficial-data.js'

@functools.lru_cache(maxsize=1)
def load_model():
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    local = os.environ.get('BABY_CHATTERBOX_DIR')
    if local:
        return ChatterboxMultilingualTTS.from_local(Path(local), device='cpu')
    return ChatterboxMultilingualTTS.from_pretrained(device='cpu')

def official_audio(folder, narration):
    # Keep the exact approved opening/closing clips. No device or adult TTS.
    bank = json.loads(BANK.read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
    for index,slug in [(0,'crypy-news-abertura'),(2,'crypy-news-fechamento')]:
        (folder/f'{index}.mp3').write_bytes(base64.b64decode(bank[slug],validate=True))
        run('ffmpeg','-v','error','-i',f'{index}.mp3','-ar','24000','-ac','1',f'{index}.wav',cwd=folder)
    import torchaudio
    import torch
    torch.manual_seed(7)
    torch.set_num_threads(min(5, torch.get_num_threads()))
    model = load_model()
    prompt = folder/'0.wav'
    samples = model.generate(narration,language_id='pt',audio_prompt_path=str(prompt),temperature=0.65)
    if not torch.isfinite(samples).all() or samples.abs().max().item() < 0.001:
        raise ValueError('Voz do BABY sem sinal utilizável')
    torchaudio.save(str(folder/'1.wav'),samples,model.sr,encoding='PCM_S',bits_per_sample=16)
    marks = []
    with wave.open(str(folder/'speech.wav'),'wb') as audio:
        audio.setparams((1,2,24000,0,'NONE',''))
        for i in range(3):
            with wave.open(str(folder/f'{i}.wav'),'rb') as src:
                if src.getparams()[:3] != (1,2,24000) or not 12000 < src.getnframes() < 720000:
                    raise ValueError('Fala oficial inválida')
                start = audio.getnframes()/24000
                audio.writeframes(src.readframes(src.getnframes()))
                audio.writeframes(bytes(12000))
                marks.append((start,audio.getnframes()/24000))
    return marks

Path = pathlib.Path
API = 'https://crypy-baby-reserve.onrender.com/api/crypy-news'
def run(*cmd, **kw):
    return subprocess.run(cmd, check=True, timeout=120, **kw)

def current(data):
    if data.get('schema') != 'crypy.news.v1' or not data.get('ok'):
        return
    now = dt.datetime.now(dt.timezone.utc)
    for item in data['items']:
        if item.get('sourceId') != 'google-news-cripto' or not str(item.get('link')).startswith('https://'):
            continue
        try:
            date = dt.datetime.fromisoformat(item['publishedAt'])
            if not 0 <= (now-date).total_seconds() < 86400:
                continue
        except (KeyError, ValueError, TypeError):
            continue
        title, _, source = ' '.join(item['title'].split()).rpartition(' - ')
        if 8 <= len(title) <= 145 and 2 <= len(source) <= 42:
            yield item, title, source, date.astimezone(dt.timezone(dt.timedelta(hours=-3)))

def build(out, data):
    out.mkdir(parents=True,exist_ok=True)
    manifest = out/'latest.json'
    old = json.loads(manifest.read_text()) if manifest.exists() else {}
    story = next(current(data),None)
    if not story:
        return 'Sem manchete recente elegível'
    item,title,source,date = story
    key = hashlib.sha256(item['link'].encode()).hexdigest()
    if old.get('voice') == VOICE and old.get('link') == item['link'] and old.get('title') == item['title'] and (out/(key+'.mp4')).exists():
        return 'Já gerado'
    parts = ['Olá! Eu sou o BABY e este é o CRYPY NEWS.',title,'Isso é tudo por hoje. Conhecimento que protege!']
    narration = 'Segundo '+source+', '+title
    from num2words import num2words
    narration = re.sub(r'\bETFs?\b',lambda m:'ê tê éfes' if m[0].endswith('s') else 'ê tê éfe',narration).replace('%',' por cento')
    narration = re.sub(r'(?<![.,0-9])\b[0-9]{1,4}\b(?![.,][0-9])',lambda m:num2words(int(m[0]),lang='pt_BR'),narration)
    narration = narration.replace('BlockTrends','Blóqui Trênds')
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        folder = Path(tmp).resolve()
        marks = official_audio(folder,narration)
        duration = marks[-1][1]
        if not 3 < duration < 45:
            raise ValueError('Duração inválida')
        cover = (out/'covers'/(key+'.png')).resolve()
        args = ['-loop','1','-i',str(cover)] if cover.exists() else ['-f','lavfi','-i','color=0x10312d:s=720x364']
        filters = ['[0:v]scale=720:364:force_original_aspect_ratio=increase,crop=720:364,pad=720:1280:0:188:0x07131d',
                   'drawbox=x=36:y=64:w=9:h=55:c=0x56ffb2:t=fill']
        def label(name, value, x,y,size,color='white',extra=''):
            (folder/name).write_text(value, encoding='utf8')
            filters.append(f"drawtext=font='DejaVu Sans Bold':textfile={name}:expansion=none:fontsize={size}:fontcolor={color}:x={x}:y={y}:line_spacing=10{extra}")
        label('brand','CRYPY NEWS',65,70,42)
        label('tag','BABY   /   FLASH',456,84,23,'0x56ffb2')
        label('date',date.strftime('%d.%m.%Y     %H:%M BRT'),38,596,24,'0x56ffb2')
        label('headline',textwrap.fill(title,26),38,666,35)
        label('source','Fonte • '+source,38,993,21,'0xffda73')
        if not cover.exists():
            label('desk','B A B Y   /   N E W S','(w-tw)/2',348,38,'0x56ffb2')
        for i,(start,end) in enumerate(marks):
            caption = parts[i] if i != 1 else '↑  Manchete em destaque'
            label('line'+str(i),textwrap.fill(caption,40),38,1164,23,'white',f":enable='between(t,{start},{end})'")
        graph = ','.join(filters)+'[base];[1:a]showwaves=s=640x74:mode=cline:colors=0x56ffb2:rate=25[wave];[base][wave]overlay=40:1050:shortest=1[v]'
        run('ffmpeg','-loglevel','error',*args,'-i','speech.wav','-filter_complex',graph,'-map','[v]','-map','1:a','-c:v','libx264','-threads','2','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart','-t',str(duration),'video.mp4',cwd=folder)
        probe = json.loads(run('ffprobe','-v','error','-show_streams','-of','json','video.mp4',cwd=folder,stdout=subprocess.PIPE).stdout)
        assert {s['codec_name'] for s in probe['streams']} == {'h264','aac'}
        assert all(abs(float(s['duration'])-duration)<0.3 for s in probe['streams'])
        info = dict(voice=VOICE, link=item['link'], title=item['title'], file=key+'.mp4', publishedAt=item['publishedAt'])
        (folder/'latest.json').write_text(json.dumps(info))
        os.replace(folder/'video.mp4',out/info['file'])
        os.replace(folder/'latest.json',manifest)
        return info['file']

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output',type=Path)
    parser.add_argument('--fixture',type=Path)
    parser.add_argument('--watch', action='store_true', help='Uma consulta por hora, máximo de 24 ciclos')
    opts = parser.parse_args()
    import time
    for cycle in range(24 if opts.watch else 1):
        if cycle:
            time.sleep(3600)
        try:
            if opts.fixture:
                data = json.loads(opts.fixture.read_text())
            else:
                with urllib.request.urlopen(API,timeout=25) as response:
                    data = json.loads(response.read(1000000))
            print(build(opts.output,data),flush=True)
        except Exception as exc:
            if not opts.watch:
                raise
            print('Boletim suspenso nesta rodada',type(exc).__name__,flush=True)
