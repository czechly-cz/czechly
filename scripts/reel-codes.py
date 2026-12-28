"""Rebuild just the admin QR matrices. Requires Node.js and libqrencode.so.4."""
import base64
import ctypes as C
import json
from pathlib import Path
import subprocess

class QR(C.Structure):
    _fields_ = [('version', C.c_int), ('width', C.c_int), ('data', C.POINTER(C.c_ubyte))]

lib = C.CDLL('libqrencode.so.4')
lib.QRcode_encodeString8bit.argtypes = [C.c_char_p, C.c_int, C.c_int]
lib.QRcode_encodeString8bit.restype = C.POINTER(QR)
lib.QRcode_free.argtypes = [C.POINTER(QR)]
lib.QRcode_free.restype = None

def matrix(url):
    code = lib.QRcode_encodeString8bit(url.encode(), 0, 1)
    if not code:
        raise ValueError(url)
    try:
        n = code.contents.width
        bits = bytearray((n*n+7)//8)
        for i in range(n*n):
            bits[i//8] |= (code.contents.data[i] & 1) << (i%8)
        return [n, base64.b64encode(bits).decode()]
    finally:
        lib.QRcode_free(code)

if __name__ == '__main__':
    ids = json.loads(subprocess.check_output(['node', '-e',
        "require('./scenes.js'); console.log(JSON.stringify([...Scenes50,...Scenes51].map(v=>v[0])))"]))
    for lang in ('cs','ru','uk','en'):
        rows = {key:matrix(f'https://czechly-sigma.vercel.app/?lang={lang}#conversation/{key}') for key in ids}
        for folder in ('reels60', 'apps/web/public/reels60'):
            Path(folder, f'qr-{lang}.json').write_text(json.dumps(rows, indent=1)+'\n')
