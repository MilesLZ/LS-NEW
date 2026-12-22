#!/usr/bin/env python3
"""Bundle the app files into worker/assets.js so the Worker can serve the app. Run from anywhere."""
import json, os, base64
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CT = {'html':'text/html','css':'text/css','js':'application/javascript','json':'application/json','woff2':'font/woff2'}
skip = {'worker','.git','node_modules','banks','docs','tools'}
out = {}
for d, ds, fs in os.walk(root):
    ds[:] = [x for x in ds if x not in skip]
    for f in fs:
        ext = f.rsplit('.',1)[-1]
        if ext not in CT: continue
        p = os.path.join(d, f); k = os.path.relpath(p, root).replace(os.sep,'/')
        if ext == 'woff2': out[k] = {'t':CT[ext],'x':1,'b':base64.b64encode(open(p,'rb').read()).decode()}
        else: out[k] = {'t':CT[ext]+'; charset=utf-8','b':open(p,encoding='utf-8').read()}
pub = os.path.join(root,'worker','publish.txt')   # untracked: "asset/path.json=relative/source/file.json" per line (unguessable paths for private downloads)
if os.path.exists(pub):
    for line in open(pub).read().splitlines():
        if '=' in line and not line.startswith('#'):
            k, f = line.split('=', 1)
            out[k.strip()] = {'t': 'application/json; charset=utf-8', 'b': open(os.path.join(root, f.strip()), encoding='utf-8').read()}
open(os.path.join(root,'worker','assets.js'),'w').write('export const ASSETS='+json.dumps(out)+';\n')
print(len(out),'files')
