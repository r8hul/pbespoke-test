# After each deploy: check every public page, then tell IndexNow (Bing and partners) what changed today.
import datetime, json, re, sys, time, urllib.request, urllib.error
U = 'https://pbespoke.com/'
KEY = 'bfd1b6e01affc2302f098ce0a52e5296'

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        return None

def get(url, follow=True):
    o = urllib.request.build_opener() if follow else urllib.request.build_opener(NoRedirect)
    q = urllib.request.Request(url, headers={'User-Agent': 'PBespoke-site-check'})
    try:
        r = o.open(q, timeout=30)
        return r.status, r.headers, r.read().decode('utf8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, e.headers, ''

time.sleep(20)
bad = []
local = open('sitemap.xml', encoding='utf8').read()
for _ in range(10):
    if get(U + 'sitemap.xml?t=%d' % time.time())[2].strip() == local.strip():
        break
    time.sleep(20)
rows = re.findall(r'<loc>(https://pbespoke\.com/[^<]*)</loc><lastmod>([^<]*)', local)
for u, _ in rows:
    s, _h, t = get(u)
    c = re.search(r'rel="canonical" href="([^"]*)', t)
    if s != 200 or not c or c.group(1) != u or 'noindex' in t[:3000]:
        bad.append((u, s, c and c.group(1)))
    for x in re.findall(r'ld\+json">(.*?)</script>', t, re.S):
        json.loads(x)
print(len(rows), 'pages checked, problems:', bad)
for v in ('http://pbespoke.com/', 'http://www.pbespoke.com/', 'https://www.pbespoke.com/', U + 'home/', U + 'no-such-page/'):
    s, h, _t = get(v, False)
    print(v, s, h.get('Location'))
print('key file', get(U + KEY + '.txt')[2].strip() == KEY)
day = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).date().isoformat()
new = [u for u, d in rows if d == day]
moved = ['pricing', 'shirts', 'pants', 'vests', 'suits-tuxedos', 'about-us', 'faq']
for m in moved:
    s, _h, t = get(U + m + '/')
    print('moved', m, s, re.search(r'url=([^"]*)', t).group(1) if s == 200 else '')
if new:
    new += [U + m + x for m in moved for x in ('', '/')]
    q = urllib.request.Request('https://api.indexnow.org/indexnow', method='POST', headers={'Content-Type': 'application/json; charset=utf-8'},
        data=json.dumps({'host': 'pbespoke.com', 'key': KEY, 'keyLocation': U + KEY + '.txt', 'urlList': new}).encode())
    try:
        print('IndexNow', urllib.request.urlopen(q, timeout=30).status, 'for', len(new), 'pages')
    except urllib.error.HTTPError as e:
        print('IndexNow refused', e.code, e.read()[:300])
sys.exit(1 if bad else 0)
