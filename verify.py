"""Check static references, structured data and sitemap before publishing."""
from html.parser import HTMLParser
from urllib.parse import urlsplit
from pathlib import Path
import json,re,xml.etree.ElementTree as ET
root=Path(__file__).parent
class Reader(HTMLParser):
 def __init__(self):
  super().__init__();self.tags=[]
 def handle_starttag(self,tag,attrs):self.tags.append((tag,dict(attrs)))
 def values(self,tag,attr):return [a[attr] for t,a in self.tags if tag==t and attr in a]
docs={};urls=set();titles=set();descs=set()
for path in root.glob('*.html'):
 d=Reader();src=path.read_text();d.feed(src)
 if path.name in {'404.html','thanks.html'}:
  assert 'noindex, follow' in src and '<form' not in src
  assert len([t for t,a in d.tags if t=='h1'])==1
  continue
 docs[path.name]=d
 assert len([t for t,a in d.tags if t=='h1'])==1
 ids=[a['id'] for t,a in d.tags if 'id' in a]
 assert len(ids)==len(set(ids))
 title=re.search(r'<title>(.*?)</title>',src).group(1)
 desc=[a['content'] for t,a in d.tags if a.get('name')=='description'][0]
 titles.add(title);descs.add(desc)
 canonical=[a['href'] for t,a in d.tags if a.get('rel')=='canonical'][0]
 urls.add(canonical)
 assert urlsplit(canonical).scheme=='https'
 assert canonical.endswith('/' if path.name=='index.html' else '/'+path.name)
 schema=json.loads(re.search(r'<script type="application/ld\+json">(.+?)</script>',src).group(1))
 assert any(item['@type']=='WebPage' and item['url']==canonical for item in schema['@graph'])
 assert [a['content'] for t,a in d.tags if a.get('property')=='og:url']==[canonical]
 assert all('alt' in a and 'width' in a and 'height' in a for t,a in d.tags if t=='img')
 assert all((root/urlsplit(x).path).is_file() for x in d.values('img','src')+d.values('script','src'))
 for t,a in d.tags:
  if t=='link' and a.get('rel') in ('preload','stylesheet','icon'):assert (root/urlsplit(a['href']).path).is_file()
  if a.get('property')=='og:image':assert (root/a['content'].split('/')[-1]).is_file()
 assert '127.0.0.1' not in src and 'qa-preview' not in src
 print(path.name,'title',len(title),'description',len(desc))
assert len(docs)==len(urls)==len(titles)==len(descs)==7
assert urls=={x.text for x in ET.parse(root/'sitemap.xml').iter() if x.tag.endswith('}loc')}
references=0
for name,d in docs.items():
 for href in d.values('a','href'):
  ref=urlsplit(href)
  if ref.scheme:assert ref.scheme in ('mailto','tel','https');continue
  dest=ref.path or name
  assert dest in docs
  if ref.fragment:assert any(a.get('id')==ref.fragment for t,a in docs[dest].tags)
  references+=1
assert (root/'404.html').is_file()
assert (root/'inter-latin.woff2').read_bytes()[:4]==b'wOF2'
assert not (root/'qa-preview.html').exists()
print('Passed: seven SEO records, sitemap URLs, asset sources and',references,'internal links.')
for name, parsed in docs.items():
 src=(root/name).read_text()
 assert 'tel:' not in src.split('</header>')[0]
 assert parsed.values("a","href").count('tel:+919820775333')==1
 assert ('formation.js' in [urlsplit(i).path for i in parsed.values('script','src')])==(name=='index.html')
 assert ('id="playback"' in src)==(name=='index.html')
assert not any((root/p).exists() for p in ['test.html','test.js','stages.html'])
print("Confirmed all headers are phone-free and the animation loads only on the homepage.")

# Shared navigation and enquiry contracts for every generated page.
import hashlib
for name, parsed in docs.items():
 src=(root/name).read_text()
 assert 'href="privacy.html"' in src
 if name=='privacy.html':
  assert not parsed.values('script','src') and '<form' not in src
  assert 'Privacy%20request' in src
  continue
 for asset in ('site.js','site.css'):
  assert asset+'?v='+hashlib.sha256((root/asset).read_bytes()).hexdigest()[:12] in src
 assert 'aria-controls="nav-links"' in src and 'id="nav-links"' in src
 assert 'aria-describedby="service-hint privacy"' in src and 'id="privacy"' in src
 assert src.index('id="enquiry"') < src.index('<address>')
 assert '<option value="">Choose a service</option>' in src
 selected=[a['data-slug'] for t,a in parsed.tags if t=='option' and 'selected' in a]
 assert selected==([] if name=='index.html' else [Path(name).stem])
 if name=='index.html':
  offers=parsed.values('details','data-service')
  assert len(set(offers))==5
  for service in offers:
   assert '>'+service.replace('&','&amp;')+'</option>' in src
 if name=='business-advisory.html':
  assert '<h2 id="contact-title">Discuss a project</h2>' in src
assert not (root/'checks.html').exists()
print('Verified draft guidance, mobile navigation targets, service choices and asset versions.')

# Check the name and logo on all pages, including the text available without animation.
brand='Garden Agencies Private Limited'
motto='Connecting Markets. Creating Opportunities. Growing Together.'
mark='mark.svg?v='+hashlib.sha256((root/'mark.svg').read_bytes()).hexdigest()[:12]
for name, parsed in docs.items():
 src=(root/name).read_text()
 assert 'global trade' not in src.lower()
 assert parsed.values('img','src').count(mark)==2
 assert any(t=='link' and a.get('rel')=='icon' and a.get('href')==mark for t,a in parsed.tags)
 org=next(e for e in json.loads(re.search(r'<script type="application/ld\+json">(.+?)</script>',src).group(1))['@graph'] if e['@type']=='LocalBusiness')
 assert org['name']==brand and org['slogan']==motto
 assert org['geo']=={'@type':'GeoCoordinates','latitude':19.164322,'longitude':72.851083}
 if name!='privacy.html':
  faq=next(e for e in json.loads(re.search(r'<script type="application/ld\+json">(.+?)</script>',src).group(1))['@graph'] if e['@type']=='FAQPage')
  from html import escape
  qs=faq['mainEntity']
  assert len(qs)==(5 if name=='index.html' else 3)
  assert all('<summary>'+escape(q['name']) in src and '<p>'+escape(q['acceptedAnswer']['text'])+'</p>' in src for q in qs)
  assert any(x.startswith('https://wa.me/919820775333?text=') for x in parsed.values('a','href'))
  if name!='index.html':
   words=len(re.sub('<[^>]+>',' ',src.split('<section class="service-page shell">')[1].split('<section id="contact"')[0]).split())
   assert 400<=words<=700,(name,words)
 if name=='index.html':
  for pattern,expected in [(r'<h1 id="hero-title">(.*?)\n',brand),(r'<p class="motto">(.*?)</p>',motto)]:
   assert re.sub('<[^>]*>','',re.search(pattern,src).group(1))==expected
  assert 'formation.js?v='+hashlib.sha256((root/'formation.js').read_bytes()).hexdigest()[:12] in src
print('Verified the logo, full company name and tagline.')

for name, parsed in docs.items():
 src=(root/name).read_text()
 org=json.loads(re.search(r'<script type="application/ld\+json">(.+?)</script>',src).group(1))['@graph'][0]
 ids={i['propertyID']:i['value'] for i in org['identifier']}
 assert ids==dict(CIN='U52190MH2021PTC360792',GSTIN='27AAJCG0405F2ZZ',IEC='AAJCG0405F')
 assert all(f'{k} {v}' in src.split('<footer')[1] for k,v in ids.items())
 times=org['openingHoursSpecification'][0]
 assert (times['opens'],times['closes'])==('10:30','18:00')
 assert [i.split('/')[-1] for i in times['dayOfWeek']]==['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
 if name!='privacy.html':
  assert 'Monday–Saturday, 10:30 am–6:00 pm IST' in src
  assert 'Use this email for any of our services.' in src
  assert 'data-inbox="https://garden-agencies.skillfulhaven65.chatgpt.site/enquiries"' in src
 assert org['url']=='https://helloleonidadecode-design.github.io/garden-agencies/' or __import__('os').getenv('ORIGIN')
print('Checked identifiers, opening hours, quote endpoint and business metadata.')
