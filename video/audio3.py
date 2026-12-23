import json, os, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('models/kokoro-v1.0.onnx','models/voices-v1.0.bin')
sc = json.load(open('script3.json'))
os.makedirs('audio3', exist_ok=True)
for key, text in sc.items():
    a, sr = k.create(text, voice='af_bella', speed=0.97, lang='en-us')
    sf.write(f'audio3/{key}.wav', a, sr)
    print(key, round(len(a)/sr,2))
