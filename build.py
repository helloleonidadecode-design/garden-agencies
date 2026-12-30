"""Generate static, portable pages. ORIGIN includes the deployment's base path."""
import base64, hashlib, json, os
from pathlib import Path
from html import escape as esc
from urllib.parse import quote, urlsplit
from service_copy import guides

root=Path(__file__).parent
out=root
origin=os.getenv('ORIGIN','https://helloleonidadecode-design.github.io/garden-agencies/').rstrip('/')+'/'
base=urlsplit(origin)
assert base.scheme=='https' and base.hostname and not (base.query or base.fragment or base.username)
assert all(c.isalnum() or c in ':/-.' for c in origin)
endpoint='https://garden-agencies.skillfulhaven65.chatgpt.site/enquiries'
post_target=''
connect=endpoint

def version(file):
    digest=hashlib.sha256((out/file).read_bytes()).hexdigest()[:12]
    return f'{file}?v={digest}'
def integrity(file):
    return 'sha384-'+base64.b64encode(hashlib.sha384((out/file).read_bytes()).digest()).decode('ascii')

# frame-ancestors and nosniff are response-only. Keep them out of the HTML policy.
policy=("default-src 'none'; base-uri 'none'; object-src 'none'; "
        "script-src 'self'; script-src-attr 'none'; style-src 'self'; "
        f"font-src 'self'; media-src 'self'; img-src 'self' data:; connect-src {connect}; "
        f"frame-src 'none'; worker-src 'none'; form-action {post_target}mailto:")
(out/'_headers').write_text(f"""/*
  Content-Security-Policy: {policy}; frame-ancestors 'none'
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000
""")
def include_script(file):
    return f'<script src="{version(file)}" integrity="{integrity(file)}" defer></script>'

company='Garden Agencies Private Limited'
email='semiconductor@garden-agencies.com'
phone='+91 98207 75333'
map_url='https://www.google.com/maps/search/?api=1&query=19.164322%2C72.851083'
street='Aarey Road, opposite Udipi Vihar Hotel, Jay Prakash Nagar, Goregaon East'
cin='U52190MH2021PTC360792'
gstin='27AAJCG0405F2ZZ'
iec='AAJCG0405F'
hours='Monday–Saturday, 10:30 am–6:00 pm IST'
identifiers={'CIN':cin,'GSTIN':gstin,'IEC':iec}
icons={
'globe':'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>',
'phone':'<path d="M7.5 3H4.7A2.1 2.1 0 0 0 2.6 5.2c.8 8.8 7.7 15.5 16.2 16.2a2.1 2.1 0 0 0 2.2-2.1v-3a2 2 0 0 0-1.5-1.9l-3.3-.9a2 2 0 0 0-1.9.6l-1.4 1.4a15.9 15.9 0 0 1-4.5-4.4L10 9.5a2 2 0 0 0 .5-1.9l-1-3.1A2 2 0 0 0 7.5 3Z"/>',
'mail':'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 8 6a1.7 1.7 0 0 0 2 0l8-6"/>',
'pin':'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.9"/>',
'grid':''.join(f'<rect x="{x}" y="{y}" width="7.2" height="7.2" rx="1.5"/>' for x in (3,13.8) for y in (3,13.8)),
'chevron':'<path d="m6 9 6 6 6-6"/>',
'plus':'<path d="M4 12h16M12 4v16"/>',
'chip':'<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3m6.5 4H19m2.5 6H19M9 19v3m6-3v3M2 9h3m-3 6h3"/>',
'ship':'<path d="m2 13 10-4 10 4-2 5M4 18l-2-5m3-1V6h14v6M9 6V3h6v3m-3 3v8M2 20q2 2 5 0 2 2 5 0 2 2 5 0 2 2 5 0"/>',
'metal':'<path d="m7 7 1.5-4h7L17 7v2H7ZM2 17l1.5-5H10l1 5v2H2Zm11 0 1-5h6.5l1.5 5v2h-9ZM7 7h10M2 17h9m2 0h9"/>',
'factory':'<path d="M2 21V4h4l1 10 6-4v4l8-4v11ZM6 17h1m4 0h1m4 0h1"/>',
'case':'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M2 12q10 4 20 0m-10 1v3"/>',
'check':'<path d="m5 12 4 4L20 5"/>',
'copy':'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/>',
'quote':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 12h8m-8 4h5"/>'
}
def icon(key):
    return f'<svg class="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{icons[key]}</svg>'

services=[
dict(slug="import-export",name="Import & Export",title="Import and export services",seo="Import & Export Services in Mumbai",image="export",icon="ship",alt="Container ship leaving a port at dusk",
 summary="We help Indian importers find suppliers abroad and Indian exporters find overseas buyers. We also coordinate shipping, paperwork and customs clearance.",
 intro="If you have a purchase order, tell our Mumbai team which shipping arrangements are in place. If you need a supplier or buyer, send the product details, quantity and route.",
 needs=["Product description and order quantity","Origin and destination, including ports if known","Target delivery date and any agreed shipping terms"],hint="What are you buying or selling? Include the quantity, origin, destination and target date."),
dict(slug="semiconductors",name="Semiconductors & Electronics",title="Semiconductor and electronic component sourcing",seo="Electronic Component Sourcing in Mumbai",image="chips",icon="chip",alt="Microprocessor and fine circuit board traces",
 summary="Share a part number and quantity. We check component availability with suppliers and prepare a quotation for your order.",
 intro="Send the manufacturer’s full part number, including any suffix for the package or revision. Do you need an exact match, or can you consider alternatives?",
 needs=["Manufacturer and complete part number","Quantity for each component","Delivery city, required date and any package restrictions"],hint="Give the manufacturer, full part number and quantity for each item. Include your delivery city, target date and whether you can accept alternatives."),
dict(slug="metals",name="Metals & Resources",title="Metals and industrial scrap trading",seo="Metals & Industrial Scrap Trading in Mumbai",image="steel",icon="metal",alt="Rolled metal coils in an industrial warehouse",
 summary="We bring buyers and sellers together for ferrous and non-ferrous metals, industrial scrap and recyclable materials.",
 intro="Are you buying or selling? Include the metal grade, form, condition and weight. For scrap, tell us whether it’s sorted or mixed and where it can be collected.",
 needs=["Whether you’re buying or selling, plus the type, grade and condition of the metal","Quantity with units and availability date","Collection or delivery location"],hint="Are you buying or selling? Include the grade, form and weight of the metal. Tell us where and when you need collection or delivery."),
dict(slug="machinery",name="Industrial Machinery",title="Industrial machinery sourcing",seo="Industrial Machinery Sourcing in Mumbai",image="machinery",icon="factory",alt="Robotic arm working on a metal component",
 summary="We help you find production equipment that meets your technical specifications and can handle the volume you need.",
 intro="What does your production line need to do? Tell us which features are essential and which are optional. We can ask suppliers to quote against the same specification so you can compare their offers.",
 needs=["Machine type, application and preferred model if known","Capacity, power requirements and quantity","Delivery site and target date"],hint="Describe the machine, required output and essential features. Include the quantity, delivery address and target date."),
dict(slug="business-advisory",name="Business Advisory",title="Business and redevelopment advisory",seo="Business & Redevelopment Advisory in Mumbai",image="advisory",icon="case",alt="Two business professionals reviewing a redevelopment plan",
 summary="We assist with redevelopment projects, auction preparation, funding enquiries, legal liaison and debt recovery coordination.",
 intro="For redevelopment, tell us where the property is and who’s involved. For an auction, share the public notice, lot details and bid deadline. A short summary is enough for a funding enquiry or an overdue payment.",
 needs=["Type of advisory support needed","Project location and current stage","Upcoming deadlines and preferred contact details"],hint="What decision are you facing? Include the project location, its current stage and any deadline.")
]
for s in services:
    s['path']=s['slug']+'.html'
    s['guide']=guides[s['slug']]

def whatsapp(service=None):
    topic=service['name'] if service else 'a quote'
    message=f'Hello Garden Agencies, I would like to ask about {topic}.'
    return 'https://wa.me/919820775333?text='+quote(message,safe='')

faq=[
 ("What information do I need for a quotation?","Start with the product, quantity, delivery location and target date. For electronics, include the manufacturer and full part number. For metals, include the grade, form and weight."),
 ("Can you help if I already have a supplier?","Yes. Tell us what you have arranged so far. We can coordinate the remaining import or export documentation, shipping, customs clearance and delivery."),
 ("Can I enquire about several components at once?","Yes. List the part number and quantity for each component on a separate line. For a longer list, email your bill of materials as a spreadsheet."),
 ("Do you work with both buyers and sellers of metals?","Yes. We help businesses buy and sell ferrous and non-ferrous metals, industrial scrap and recyclable materials. Describe the condition of the material and tell us where it needs to be collected or delivered."),
 ("Where is Garden Agencies based?","Our office is on Aarey Road, opposite Udipi Vihar Hotel in Jay Prakash Nagar, Goregaon East, Mumbai, Maharashtra 400063. You can call us on +91 98207 75333 to arrange a visit.")
]
motto = ('Connecting Markets.', 'Creating Opportunities.', 'Growing Together.')
def brand(compact=False):
    name='' if compact else '<span class="wordmark">Garden Agencies<small>Private Limited</small></span>'
    return f'''<a class="brand" href="index.html" aria-label="Garden Agencies home"><img width="54" height="54" src="{version('mark.svg')}" alt="">{name}</a>'''
def header(s):
    home='index.html' if s else ''
    playback='' if s else '''<button id="playback" type="button" hidden aria-label="Silica sand, Pause animation">
<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
<path class="pause" d="M8 6v12M16 6v12"/>
<path class="play" d="M7 4l12 8-12 8Z"/>
<path class="again" d="M4 10a8.2 8.2 0 1 1 1.4 7M4 4v6h6"/>
</svg>
<span>Silica sand</span></button>'''
    return f'''<a href="#main" class="skip">Skip to content</a>
<header id="header">
<div class="mast">{brand(not s).replace('href="index.html"',f'href="{home}#home"')}{dock(s) if not s else ''}{playback}</div>
</header>'''
def dock(s):
    home='index.html' if s else ''
    nav=''.join(f'<a href="{home}#{target}"'+(' aria-current="location"' if target==('home' if not s else 'services') else '')+f'>{name}</a>' for target,name in [('home','Home'),('services','Services'),('about','About'),('faq','FAQ')])
    return f'''<nav aria-label="Main" id="menu">
<button type="button" id="menu-toggle" aria-expanded="false" aria-controls="nav-links" hidden>
<svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 5h16M1 12h16"/></svg>Menu</button>
<div id="nav-links">{nav}</div>
<noscript><a href="#footer-links">Menu</a></noscript>
<a class="enquire" href="#contact"><span>Get a quote</span><span>Quote</span></a></nav>'''
def hero():
    milestones = [('Sand','silica'),('Crystal','ingot'),('Wafer','patterned'),('Die','die'),('Chip','silicon')]
    choices = ''.join(f'<button type="button" data-still="{version(image+".webp")}">{name}</button>' for name,image in milestones)
    return f'''<section class="hero" id="home" aria-labelledby="hero-title">
<div class="stage">
<div class="story-copy">
<h1 id="hero-title"><span class="nameplate"><span>Garden</span> <span>Agencies</span></span> <span class="legal-name">Private Limited</span>
</h1>
<p class="proposition">Based in Mumbai since 2021, we source semiconductors, metals and industrial machinery for Indian businesses.</p>
<div class="hero-actions"><a class="btn gold" href="#contact">Get a quote</a>
<a class="btn outline" href="{whatsapp()}" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
<p class="motto"><span class="motto-full">{' '.join(f'<span>{phrase}</span>' for phrase in motto)}</span></p>
</div>
<div class="silicon-story">
<div class="product">
<a class="silicon" href="semiconductors.html" aria-label="Explore semiconductor sourcing">
<span class="shot">
<picture><source media="(max-width: 800px)" srcset="{version('silica-720.webp')}">
<img class="poster" src="{version('silica.webp')}" data-small="{version('silicon-720.webp')}" width="1152" height="864" alt="Silica sand and a single magnified grain" fetchpriority="high"></picture>
<video id="formation" width="1152" height="864" data-src="{version('process.mp4')}" data-small="{version('process-small.mp4')}" preload="auto" muted playsinline disablepictureinpicture aria-hidden="true"></video>
</span>
</a>
</div>
<div class="process" hidden>
<div class="process-heading"><button type="button" id="explore" aria-label="From sand to chip, play animation">From sand to chip</button><button type="button" aria-haspopup="dialog" id="wafer-open">Wafer film <span>· 5s</span></button></div>
<div class="rail" role="group" aria-label="From silica sand to a chip, simplified view">
{choices}
</div>
<p id="insight">Silica sand is a source of silicon.</p>
<dialog id="wafer-modal" aria-labelledby="film-title">
<div class="wafer-head"><h2 id="film-title">A closer look at a wafer</h2><button type="button" aria-label="Close wafer film" id="wafer-close" autofocus>×</button></div>
<video id="wafer-film" width="1280" height="720" controls muted playsinline preload="none" data-poster="wafer.webp" aria-label="Light moves over a patterned silicon wafer"></video>
<p>Each rectangle is a die. After testing, the wafer is cut to separate the individual dies.</p>
<small>Illustrative process. Garden Agencies sources electronic components.</small>
</dialog>
</div></div>
<div class="story-bottom"><a class="office" href="{esc(map_url)}" target="_blank" rel="noopener noreferrer">Mumbai, India</a><span class="scroll-cue"><svg aria-hidden="true" width="18" height="23" viewBox="0 0 18 23" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="1" width="14" height="21" rx="7"/><path d="M9 6v4" stroke-linecap="round"/></svg>Scroll through the process</span><a href="#services">Explore services</a></div>
</div></section>'''
def service_explorer():
    sheets=''
    first=services[0]
    for i,s in enumerate(services):
        sheets+=f'''<details name="service" class="offer" data-photo="{s['image']}.webp" data-alt="{esc(s['alt'])}" data-service="{esc(s['name'])}" {'open' if i==0 else ''}><summary><h3>{esc(s['name'])}</h3>{icon('plus')}</summary>
<div class="offer-body"><p>{esc(s['summary'])}</p><a class="text-link" href="{s['path']}" aria-label="Explore {esc(s['name'])}">Explore service</a></div></details>'''
    return f'''<section class="section shell" id="services"><div class="heading"><h2>Our services</h2></div>
<div class="split"><div class="offers">{sheets}</div><div class="photobox" id="service-photo"><img src="{first['image']}.webp" width="760" height="504" alt="{esc(first['alt'])}" loading="lazy"></div></div></section>'''
def about():
    return f'''<section id="about" class="section band"><div class="shell split">
<div class="photobox"><img src="mumbai.webp" alt="Mumbai’s sea link and skyline at dusk" width="760" height="504" loading="lazy"></div>
<div class="about-text"><h2>About Garden Agencies</h2>
<p>Garden Agencies Private Limited is a Mumbai-based trading company incorporated in 2021. From our office in Goregaon East, we help Indian manufacturers source semiconductors, other electronic components and production equipment. We also trade in metals and industrial scrap.</p>
<p>When you’re buying a machine, one quote might include delivery and installation while another covers only the machine itself. We check each offer against your specifications and ask about extra charges so you can compare the total cost.</p>
<p>We also help Indian importers and exporters plan shipments. If you’ve already chosen a supplier, tell us what they’ve agreed to handle. We can arrange freight, coordinate customs paperwork or organise delivery to your factory or warehouse.</p>
<dl class="credentials">
<div><dt>Incorporated</dt><dd>21 May 2021</dd></div>
<div><dt>Company registration (CIN)</dt><dd>{cin}</dd></div>
<div><dt>GSTIN</dt><dd>{gstin}</dd></div>
<div><dt>Importer Exporter Code (IEC)</dt><dd>{iec}</dd></div>
</dl>
<p class="hours"><strong>Office hours</strong> {hours}</p>
<a class="text-link" href="{esc(map_url)}" target="_blank" rel="noopener noreferrer">Find our Mumbai office</a></div></div></section>'''
def questions(s=None):
    group=s['guide'] if s else {'heading':'Frequently asked questions','faq':faq}
    answers=''.join(f'<details><summary>{esc(q)}{icon("plus")}</summary><p>{esc(a)}</p></details>' for q,a in group['faq'])
    return f'''<section class="shell section qa" id="faq"><div><h2>{esc(group['heading'])}</h2></div><div>{answers}</div></section>'''
def contact(s):
    # Native fallback opens a draft. The enhanced submit button uses the
    # company endpoint without sending credentials or exposing the database.
    action='mailto:'+email
    mode=f'data-inbox="{endpoint}" enctype="text/plain"'
    online=True
    fields=('<input type="hidden" name="form-name" value="enquiries"><label hidden>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>' if online else '')
    primary='Send enquiry'
    mail_option='<button type="button" class="btn outline" id="draft" hidden>Open email draft</button>' if online else ''
    note='Use “Send enquiry” to reach our team directly. For email or WhatsApp, review the draft and send it in the app.' if online else 'Choose “Open email draft”, then review and send it in your email app. You can also use WhatsApp or copy your enquiry.'
    intro='For an auction, include the bid deadline. For redevelopment, tell us who is involved.' if s and s['slug']=='business-advisory' else 'You can send a parts list or photos by email or WhatsApp.'

    title='Discuss a project' if s and s['slug']=='business-advisory' else 'Request a quote'
    opts=''.join(f'<option data-slug="{item["slug"]}" data-hint="{esc(item["hint"])}"{" selected" if item==s else ""}>{esc(item["name"])}</option>' for item in services)
    return f'''<section id="contact" class="section band" aria-labelledby="contact-title"><div class="shell contact-grid">
<div class="contact-info"><h2 id="contact-title">{title}</h2>
<p id="contact-intro">{intro}</p></div>
<form class="enquiry" id="enquiry" name="enquiries" action="{action}" method="post" {mode}>
{fields}
<p class="form-guide">{note}</p>
<div class="pair"><label>Your name<input type="text" name="name" autocomplete="name" maxlength="80" required></label>
<label>Work email<input type="email" name="email" autocomplete="email" placeholder="name@company.com" maxlength="120" required></label></div>
<label>Service<span class="select"><select name="service" required>
<option value="">Choose a service</option>{opts}<option data-slug="general" data-hint="What would you like to ask us?">General enquiry</option></select>
<span class="selection" aria-hidden="true" hidden></span>{icon('chevron')}</span></label>
<div><label for="requirement">How can we help?</label>
<p class="help" id="service-hint"{'' if s else ' hidden'}>{esc(s['hint']) if s else ''}</p>
<textarea id="requirement" name="requirement" maxlength="850" required rows="4" aria-describedby="service-hint privacy"></textarea>
<p class="help" id="privacy">Please leave out account details and sensitive documents. <a href="privacy.html" target="_blank" rel="noopener noreferrer" aria-label="Privacy notice (opens in a new tab)">Privacy notice</a></p></div>
<div class="form-actions"><button type="submit" class="btn bright" hidden>{primary}</button><noscript><button class="btn bright" type="submit">Open email draft</button></noscript>
<button class="btn outline" type="button" id="chat" hidden>WhatsApp</button>
{mail_option}<button type="button" id="copy" class="btn outline" hidden>{icon('copy')} Copy enquiry</button></div>
<p class="note" role="status" tabindex="-1"></p>
<textarea class="fallback" aria-label="Enquiry to copy" rows="6" readonly hidden></textarea>
</form>
<address>
<a href="mailto:{email}" id="email">{icon('mail')}<span>{email}</span></a>
<p class="inbox-help">Use this email for any of our services.</p>
<div class="phone-row"><a href="tel:+919820775333">{icon('phone')}<span>{phone}</span></a>
<a class="chat-link" href="{whatsapp(s)}" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a></div>
<a href="{esc(map_url)}" target="_blank" rel="noopener noreferrer">{icon('pin')}<span>{street}, Mumbai, Maharashtra 400063, India.<br><span class="text-link">View on Google Maps</span></span></a>
<p class="hours"><strong>Mumbai office hours</strong> {hours}</p>
</address></div></section>'''
def footer(s,notice=False):
    prefix='index.html' if s else ''
    contact_prefix='index.html' if notice else ''
    links=''.join(f'<a href="{i["path"]}">{esc(i["name"])}</a>' for i in services)
    return f'''<footer class="shell" id="footer-links"><div class="bottom"><div>{brand()}<p>Goregaon East, Mumbai, India</p></div>
<div><h2>Services</h2>{links}</div>
<div><h2>Company</h2><a href="{prefix}#about">About Us</a><a href="{prefix}#faq">FAQs</a><a href="{contact_prefix}#contact">Contact</a><a href="privacy.html">Privacy notice</a><a href="#main">Back to top</a></div>
</div><div class="legal">© 2026 {company}<span>CIN {cin}</span><span>GSTIN {gstin}</span><span>IEC {iec}</span></div></footer>'''
def detail(s):
    media=('<figure class="wafer-feature"><video width="1280" height="720" preload="none" muted playsinline controls src="wafer.mp4" poster="wafer.webp" aria-label="A moving highlight shows the pattern of dies on a wafer"></video><figcaption>A patterned silicon wafer · Illustrative view</figcaption></figure>' if s['slug']=='semiconductors' else f"""<div class="photobox"><img src="{s['image']}.webp" alt="{esc(s['alt'])}" width="760" height="504" fetchpriority="high"></div>""")
    guide=s['guide']
    points=''.join(f'<article><h2>{esc(name)}</h2><p>{esc(body)}</p></article>' for name,body in guide['points'])
    needs=''.join(f'<li>{icon("check")}{esc(n)}</li>' for n in s['needs'])
    return f'''<section class="service-page shell"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="index.html#services">Services</a> / <span>{esc(s['name'])}</span></nav>
<div class="split intro"><div><h1>{esc(s['title'])}</h1><p>{esc(s['intro'])}</p><a class="btn bright" href="#contact">{'Discuss a project' if s['slug']=='business-advisory' else 'Request a quote'}</a></div>
{media}</div>
<div class="split scope"><div>{points}</div><aside><h2>What to include in your enquiry</h2><ul>{needs}</ul>
<h2>Example enquiry</h2><p class="example">{esc(guide['example'])}</p>
<a class="text-link" href="index.html#services">All services</a></aside></div></section>{questions(s)}'''
def privacy_notice():
    hosting='GitHub Pages'
    policy_url='https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement'
    forms='<p>Choosing “Send enquiry” sends your name, work email, service and message to Garden Agencies’ <a href="https://garden-agencies.skillfulhaven65.chatgpt.site/privacy.html">enquiry service</a> hosted on OpenAI. It stores the details together with a reference number and submission time in our private database. Our team can use your email address to reply.</p>'
    retention='<p>Our enquiry service marks website enquiries for deletion after 90 days. It clears expired records on the next visit to that service or the next submission. This applies to the website database only.</p>'
    return f'''<article class="shell privacy-page">
<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <span>Privacy notice</span></nav>
<h1>Privacy notice</h1>
<p class="privacy-lead">Garden Agencies Private Limited uses your contact details and message to answer questions, prepare quotations and follow up on your request.</p>
<h2>When you make an enquiry</h2>
<p>Typing in the form keeps your details on your device. Please leave out account numbers, passwords, identity documents and confidential drawings.</p>
{forms}
<p>Choosing WhatsApp opens a chat with a prepared message. When you choose WhatsApp in the form, the link includes the details you entered. WhatsApp receives that text when the link opens, and the link may remain in your browser history. You decide whether to send it to us. See the <a href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp privacy policy</a>.</p>
<p>Opening an email draft passes your details to your email app. Your provider may store a draft. Choosing “Copy enquiry” places the text on your clipboard. Clear it after use on a shared device.</p>
<h2>How long we keep enquiries</h2>
{retention}
<p>Email and WhatsApp messages can remain in the inbox or chat after our reply. To check the retention period for your message or request deletion, contact our Mumbai office. Copies in your own email or WhatsApp account are under your control.</p>
<h2>Privacy questions and complaints</h2>
<p>Contact Garden Agencies Private Limited, {street}, Mumbai, Maharashtra 400063, India. Email <a href="mailto:{email}?subject=Privacy%20request">{email}</a> or call <a href="tel:+919820775333">{phone}</a>. Include the date of your enquiry and how you sent it so we can locate it, correct it or review a deletion request.</p>
<h2>When you visit the site</h2>
<p>We use no advertising trackers or analytics cookies. Our hosting provider, {hosting}, may process technical information such as your IP address. Read the <a href="{policy_url}">{hosting} privacy statement</a>. If you open Google Maps, Google handles that visit under its own <a href="https://policies.google.com/privacy">privacy policy</a>.</p>
<a class="text-link" href="index.html#contact">Return to enquiries</a>
</article>'''

def render(s=None,notice=False):
    page=s['path'] if s else 'index.html'
    url=origin+(page if s else '')
    title=(s['seo']+' | Garden Agencies') if s else 'Garden Agencies Private Limited | Trade & Sourcing, Mumbai'
    desc=s['summary'] if s else 'Garden Agencies Private Limited in Mumbai sources semiconductors, metals and machinery, coordinates imports and exports, and offers business advisory services.'
    if notice:
        page='privacy.html'
        url=origin+page
        title='Privacy notice | Garden Agencies Private Limited'
        desc='How Garden Agencies in Mumbai handles enquiries sent by web form, email or WhatsApp, and who to contact about your personal information.'
    org={'@type':'LocalBusiness','geo':{'@type':'GeoCoordinates','latitude':19.164322,'longitude':72.851083},'hasMap':map_url,'image':origin+'mumbai.webp','@id':origin+'#organization','name':company,'alternateName':'Garden Agencies Pvt Ltd','url':origin,'logo':origin+version('mark.svg'),'slogan':' '.join(motto),'email':email,'telephone':phone,'foundingDate':'2021-05-21','identifier':[{'@type':'PropertyValue','propertyID':k,'value':v} for k,v in identifiers.items()],'taxID':gstin,'address':{'@type':'PostalAddress','streetAddress':street,'addressLocality':'Mumbai','postalCode':'400063','addressRegion':'Maharashtra','addressCountry':'IN'}}
    org['openingHoursSpecification']=[{'@type':'OpeningHoursSpecification','dayOfWeek':['https://schema.org/'+day for day in ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']],'opens':'10:30','closes':'18:00'}]
    org['areaServed']={'@type':'Country','name':'India'}
    org['contactPoint']={'@type':'ContactPoint','contactType':'Sales enquiries','telephone':phone,'email':email,'areaServed':'IN'}
    graph=[org,{'@type':'WebSite','@id':origin+'#website','url':origin,'name':company,'publisher':{'@id':org['@id']},'inLanguage':'en-IN'},{'@type':'WebPage','@id':url+'#webpage','url':url,'name':title,'description':desc,'isPartOf':{'@id':origin+'#website'},'inLanguage':'en-IN'}]
    if s:
        graph += [{'@type':'Service','name':s['title'],'description':desc,'provider':{'@id':org['@id']},'url':url,'image':origin+''+s['image']+'.webp'},
        {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':a,'item':b} for i,(a,b) in enumerate([('Home',origin),('Services',origin+'#services'),(s['name'],url)])]}]
    elif not notice:
        org['hasOfferCatalog']={'@type':'OfferCatalog','name':'Garden Agencies services','itemListElement':[{'@type':'Offer','itemOffered':{'@type':'Service','name':i['title'],'url':origin+i['path']}} for i in services]}
    if not notice:
        pairs=s['guide']['faq'] if s else faq
        graph.append({'@type':'FAQPage','@id':url+'#faq','isPartOf':{'@id':url+'#webpage'},
                      'mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in pairs]})
    schema=json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False)
    social=origin+''+(s['image']+'.webp' if s else 'social.jpg')
    if notice:
        body=privacy_notice()
    else:
        body=(dock(s)+detail(s) if s else hero()+service_explorer()+about()+questions())+contact(s)
    scripts='' if notice else include_script('site.js')
    if not s and not notice:
        scripts+='\n'+include_script('formation.js')
    (out/page).write_text(f'''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{policy}">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#061329">
<meta name="color-scheme" content="dark">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/svg+xml" href="{version('mark.svg')}">
<link rel="preload" href="inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<meta property="og:type" content="website">
<meta property="og:site_name" content="{company}">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{social}">
<meta property="og:image:alt" content="{esc(s['alt']) if s else 'Electronic components on a circuit board'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{social}">
<link rel="stylesheet" href="{version('site.css')}" integrity="{integrity('site.css')}">
<script type="application/ld+json">{schema}</script>
{scripts}
</head>
<body class="{'detail' if s or notice else 'landing'}">
{header(s or notice)}
<main id="main">{body}</main>
{footer(s or notice,notice)}
</body></html>
''')
render()
for service in services:render(service)
render(notice=True)
(out/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('  <url><loc>'+origin+path+'</loc></url>\n' for path in ['']+[s['path'] for s in services]+['privacy.html'])+'</urlset>\n')
(out/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+origin+'sitemap.xml\n')
(out/'.nojekyll').touch()

def utility(page, title, message):
    # Resolve navigation and assets from the deployment root on nested 404 URLs.
    base_path=base.path
    home=base_path
    (out/page).write_text(f'''<!DOCTYPE html>
<html lang="en-IN"><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{policy}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex, follow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#061329">
<title>{title} | Garden Agencies</title>
<link rel="icon" type="image/svg+xml" href="{home}{version('mark.svg')}">
<link rel="stylesheet" href="{home}{version('site.css')}" integrity="{integrity('site.css')}">
</head><body class="detail utility">
<header class="shell">{brand().replace('href="index.html"',f'href="{home}"').replace('src="mark.svg',f'src="{home}mark.svg')}</header>
<main id="main" class="shell"><h1>{title}</h1><p>{message}</p>
<div class="form-actions"><a class="btn gold" href="{home}">Go to homepage</a><a class="btn outline" href="{home}#services">Our services</a></div>
<a class="text-link" href="{home}#contact">Contact Garden Agencies</a></main>
</body></html>
''')

utility('404.html','Page not found','The link may be out of date. You can browse our services or contact our Mumbai office for help.')
