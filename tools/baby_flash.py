"""Local BABY bulletin. Run once per scheduler tick, never on the chat server.
Python 3.11+, pip install piper-tts==1.9.3, python -m piper.download_voices pt_BR-faber-medium
Needs FFmpeg with drawtext/libx264 and DejaVu Sans Bold. Run from model directory.
python baby_flash.py path/to/CRYPY-13-CHATBOOTS/baby-flash
Optional local covers: <output>/covers/<sha256-of-link>.png. No external image requests.
"""
import argparse, datetime as dt, hashlib, json, os, pathlib, subprocess, tempfile, textwrap, urllib.request, wave
from piper_tts import PiperVoice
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
    if old.get('link') == item['link'] and old.get('title') == item['title'] and (out/(key+'.mp4')).exists():
        return 'Já gerado'
    voice = PiperVoice.load('pt_BR-faber-medium.onnx')
    parts = ['Olá! Eu sou o Baby, do Crípi News.', 'Na manchete de '+source+':', title, 'Leia a matéria completa no link da fonte.']
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        folder = Path(tmp).resolve()
        marks = []
        with wave.open(str(folder/'speech.wav'),'wb') as audio:
            rate = voice.config.sample_rate
            audio.setparams((1,2,rate,0,'NONE',''))
            for part in parts:
                start = audio.getnframes()/rate
                for chunk in voice.synthesize(part.replace('ETFs','ê tê éfes').replace('%',' por cento')):
                    audio.writeframes(chunk.audio_int16_bytes)
                if audio.getnframes()/rate <= start:
                    raise ValueError('Sem voz')
                audio.writeframes(bytes(2*(rate//4)))
                marks.append((start,audio.getnframes()/rate))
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
            caption = parts[i] if i != 2 else '↑  Manchete em destaque'
            label('line'+str(i),textwrap.fill(caption,40),38,1164,23,'white',f":enable='between(t,{start},{end})'")
        graph = ','.join(filters)+'[base];[1:a]showwaves=s=640x74:mode=cline:colors=0x56ffb2:rate=25[wave];[base][wave]overlay=40:1050:shortest=1[v]'
        run('ffmpeg','-loglevel','error',*args,'-i','speech.wav','-filter_complex',graph,'-map','[v]','-map','1:a','-c:v','libx264','-threads','2','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart','-t',str(duration),'video.mp4',cwd=folder)
        probe = json.loads(run('ffprobe','-v','error','-show_streams','-of','json','video.mp4',cwd=folder,stdout=subprocess.PIPE).stdout)
        assert {s['codec_name'] for s in probe['streams']} == {'h264','aac'}
        assert all(abs(float(s['duration'])-duration)<0.3 for s in probe['streams'])
        info = dict(link=item['link'], title=item['title'], file=key+'.mp4', publishedAt=item['publishedAt'])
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
