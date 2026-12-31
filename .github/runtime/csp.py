"""Run from repository root after editing inline scripts in demos."""
from pathlib import Path
import re, base64, hashlib, html
def digest(source):
    return "'sha256-" + base64.b64encode(hashlib.sha256(source.encode()).digest()).decode() + "'"
scripts,attrs=set(),set()
for path in Path('.').glob('**/*.html'):
    if '.github' in path.parts: continue
    page=path.read_text()
    for tag,script in re.findall(r'<script([^>]*)>(.*?)</script>',page,re.S|re.I):
        if script and 'ld+json' not in tag: scripts.add(digest(script))
    for code in re.findall(r' on(?:error|submit)="([^"]*)"',page):
        attrs.add(digest(html.unescape(code)))
p=Path('_headers')
base=p.read_text().split('; script-src ')[0].rstrip()
policy=base+"; script-src 'self' https://challenges.cloudflare.com "+" ".join(sorted(scripts))+"; script-src-attr 'unsafe-hashes' "+" ".join(sorted(attrs))
assert max(map(len,policy.splitlines())) < 2000
p.write_text(policy+'\n')
