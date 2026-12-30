'use strict';
const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const menuLinks = Array.from(menu.querySelectorAll('a'));
const isHome = document.body.classList.contains('landing');
const sections = isHome ? menuLinks.map(a => $(a.hash)) : [];
const toggle = $('#menu-toggle');
const links = $('#nav-links');
toggle.hidden = false;

function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
}
function positionLinks() {
  const box = menu.getBoundingClientRect();
  const below = innerHeight - box.bottom;
  links.classList.toggle('above', box.top > below);
  links.style.maxHeight = Math.max(80, Math.max(box.top, below) - 22) + 'px';
}
toggle.addEventListener('click', () => {
  if (toggle.getAttribute('aria-expanded') === 'true') return closeMenu();
  positionLinks();
  toggle.setAttribute('aria-expanded', 'true');
});
menu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) || event.target.closest('.enquire')) closeMenu();
});

let frame = 0;
function updateNav() {
  frame = 0;
  if (toggle.getAttribute('aria-expanded') === 'true') {
    if (toggle.offsetWidth) positionLinks();
    else closeMenu();
  }
  let current = 'services';
  if (isHome) {
    const offset = Math.min(220, innerHeight * .3);
    current = sections.filter(el => el.getBoundingClientRect().top <= offset).pop()?.id || 'home';
  } else if ($('#contact').getBoundingClientRect().top <= 200) current='contact';
  for (const a of menuLinks) {
    if (a.hash === '#' + current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
for (const event of ['scroll','resize','pageshow']) {
  window.addEventListener(event, () => { if (!frame) frame=requestAnimationFrame(updateNav); },{passive:true});
}
updateNav();
if (isHome) {
  const offers=Array.from(document.querySelectorAll('.offer'));
  const photo=$('#service-photo img');
  for (const offer of offers) {
    // Ignore the initial open panel. A summary click covers both touch and keyboard.
    offer.querySelector('summary').addEventListener('click', () => {
      if (offer.open || edited || requirement.value || form.elements.namedItem('name').value || form.elements.email.value) return;
      service.value = offer.dataset.service;
      showService();
    });
    offer.addEventListener('toggle', () => {
      if (!offer.open) return;
      for (const other of offers) if(other!==offer)other.open=false;
      photo.alt=offer.dataset.alt;
      photo.src=offer.dataset.photo;
    });
  }
}
const form=$('#enquiry');
// Keep the form out of third-party embeds on static exports too.
// This is a usability safeguard, not a substitute for the response header.
function thirdPartyFrame() {
  if (window.top === window.self) return false;
  try { return window.top.location.origin !== location.origin; }
  catch { return true; }
}
if (thirdPartyFrame()) {
  form.hidden=true;
  const standalone=document.createElement('a');
  standalone.className='text-link';
  standalone.href=new URL('#contact',location.href).href;
  standalone.target='_blank';
  standalone.rel='noopener noreferrer';
  standalone.textContent='Open this page to make an enquiry';
  $('.contact-info').append(standalone);
}
const {service,requirement}=form.elements;
const statusLine=$('.note');
const fallback=$('.fallback');
const original=statusLine.textContent;
const destination=$('#email').textContent.trim();
const copy=$('#copy');
copy.hidden=false;
const hint = $('#service-hint');
const selection = $('.selection');
const heading = $('#contact-title');
let edited = false;
function showService() {
  const option = service.selectedOptions[0];
  hint.textContent = option.dataset.hint || '';
  hint.hidden = !hint.textContent;
  heading.textContent = option.dataset.slug === 'business-advisory' ? 'Discuss a project'
    : option.dataset.slug === 'general' ? 'Send an enquiry' : 'Request a quote';
  $('#contact-intro').textContent = option.dataset.slug === 'business-advisory'
    ? 'For an auction, include the bid deadline. For redevelopment, tell us who is involved.'
    : option.dataset.slug === 'general' ? 'Our Mumbai team handles enquiries for all five services.'
    : 'You can send a parts list or photos by email or WhatsApp.';
  // A native select remains interactive while its visible label can wrap.
  selection.textContent = option.textContent;
  selection.hidden = false;
  service.parentElement.classList.add('ready');
}
showService();
window.addEventListener('pageshow', showService);
service.addEventListener('change', () => {
  edited = true;
  showService();
});
form.addEventListener('input',event=>{
  if (event.target === fallback) return;
  edited = true;
  event.target.setCustomValidity('');
  fallback.hidden=true;
  statusLine.textContent=original;
});
function draft(){
  const data = new FormData(form);
  const name=data.get('name').trim();
  const slug=service.selectedOptions[0].dataset.slug;
  const subject = slug === 'general' ? 'General enquiry'
    : slug === 'business-advisory' ? 'Discuss a project with Business Advisory' : 'Quote request for ' + service.value;
  const body=['Hello Garden Agencies,','',requirement.value.trim(),'','Service: '+service.value,'Name: '+name,'Email: '+data.get('email').trim()].join('\r\n');
  return {subject,body};
}
function validate(){
  for(const field of [form.elements.namedItem('name'),requirement]){
    field.setCustomValidity(field.value.trim() ? '' : 'Please fill in this field.');
  }
  return form.reportValidity();
}
const chat=$('#chat');
const emailButton=$('#draft');
const inlineSend=form.querySelector('button[type=submit]');
inlineSend.hidden=!window.fetch;
chat.hidden=false;
if(emailButton)emailButton.hidden=false;

function showManual(message,text){
  fallback.hidden=false;
  fallback.value=text;
  fallback.focus();
  fallback.select();
  statusLine.textContent=message;
}
function openDraft(){
  if(form.hidden||!validate())return;
  const {subject,body}=draft();
  const link='mailto:'+destination+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  // Check the encoded length. Non-ASCII characters may need several bytes.
  if(link.length>1900){
    showManual('This message is too long for an email link. Copy the full text below and email it to '+destination+'.',subject+'\n\n'+body);
    return;
  }
  statusLine.textContent='Send the draft in your email app. If it didn’t open, choose WhatsApp or Copy enquiry.';
  location.href=link;
}
form.addEventListener('submit',e=>{
  if(form.hidden||!validate()){e.preventDefault();return}
  if(!window.fetch || !form.dataset.inbox){
    e.preventDefault();
    return openDraft();
  }
  if(form.dataset.inbox && window.fetch){
    e.preventDefault();
    sendEnquiry();
  }
});
async function sendEnquiry(){
  if(form.getAttribute('aria-busy')==='true')return;
  const data=new URLSearchParams(new FormData(form));
  const fields=Array.from(form.elements).filter(f=>!f.disabled);
  fields.forEach(f=>f.disabled=true);
  form.setAttribute('aria-busy','true');
  statusLine.textContent='Sending your enquiry…';
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(form.dataset.inbox,{method:'POST',body:data,headers:{Accept:'application/json'},
      mode:'cors',credentials:'omit',signal:controller.signal,redirect:'error'});
    const reply=await response.json();
    if(response.ok && /^GA-[A-F0-9]{12}$/.test(reply.reference)){
      form.reset();
      fallback.value='';
      fallback.hidden=true;
      edited=false;
      showService();
      statusLine.textContent='Enquiry received. Your reference is '+reply.reference+'. Our team will reply by email.';
    }else if(response.status===429){
      statusLine.textContent='Please wait a few minutes before sending again, or contact us by email or WhatsApp.';
    }else if(response.status===400){
      statusLine.textContent='Check your contact details, service and message, then try again.';
    }else throw new Error('No receipt');
  }catch{
    statusLine.textContent='We couldn’t confirm delivery. Your details are still here. Please try again, open an email draft or use WhatsApp.';
  }finally{
    clearTimeout(timeout);
    fields.forEach(f=>f.disabled=false);
    form.removeAttribute('aria-busy');
    statusLine.focus({preventScroll:true});
    statusLine.scrollIntoView({block:'nearest'});
  }
}
emailButton?.addEventListener('click',openDraft);
chat.addEventListener('click',()=>{
  if(form.hidden||!validate())return;
  const {subject,body}=draft();
  const link='https://wa.me/919820775333?text='+encodeURIComponent(body);
  if(link.length>1900){
    showManual('This message is too long for a chat link. Copy the full text and paste it into the WhatsApp chat using the link by our phone number.',subject+'\n\n'+body);
    return;
  }
  statusLine.textContent='Review the message in WhatsApp and tap Send. If the chat didn’t open, choose Copy enquiry.';
  window.open(link,'_blank','noopener,noreferrer');
});
copy.addEventListener('click',async()=>{
  if(form.hidden||!validate())return;
  const {subject,body}=draft();
  const text=subject+'\n\n'+body.replaceAll('\r\n', '\n');
  fallback.hidden=true;
  try {
    await navigator.clipboard.writeText(text);
    statusLine.textContent='Enquiry copied. Paste it into WhatsApp or an email to '+destination+'.';
  } catch {
    showManual('Copy the selected text below and paste it into WhatsApp or an email to '+destination+'.',text);
  }
});

// The light moves independently of the 3D scene and never captures input.
function installPointerGlow() {
  const disabled = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
  const glow = document.createElement('div');
  glow.className = 'pointer-glow';
  glow.setAttribute('aria-hidden', 'true');
  for (const layer of ['halo', 'core']) {
    const light = document.createElement('span');
    light.className = layer;
    glow.append(light);
  }
  document.body.append(glow);

  let release, nativeTouch = false, touchMode = null;
  function follow(point, touch) {
    if (disabled.matches) return;
    // Snap to first contact, including a new tap during the previous fade.
    if (touchMode !== touch || release) {
      clearTimeout(release);
      release = 0;
      touchMode = touch;
      glow.classList.remove('following');
      glow.classList.toggle('touch', touch);
      glow.classList.add('tracking');
    } else {
      glow.classList.add('following');
    }
    glow.style.setProperty('--at', `translate3d(${point.clientX}px,${point.clientY}px,0)`);
  }

  function hide() {
    clearTimeout(release);
    release = 0;
    nativeTouch = false;
    touchMode = null;
    glow.classList.remove('tracking');
  }

  const passive = {passive: true};
  const endTouch = () => {
    nativeTouch = false;
    if (touchMode && !release) release = setTimeout(hide, 85);
  };
  const pointer = event => {
    if (event.isPrimary && !nativeTouch) follow(event, event.pointerType === 'touch');
  };
  window.addEventListener('pointermove', pointer, passive);
  window.addEventListener('pointerdown', pointer, passive);
  window.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && !nativeTouch) endTouch();
  }, passive);
  window.addEventListener('pointercancel', () => {
    if (!nativeTouch) hide();
  }, passive);
  document.documentElement.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'touch') hide();
  }, passive);

  // Browsers cancel touch pointers during native scrolling. Passive touch
  // events keep the light under the finger without taking over the gesture.
  const touch = event => {
    if (event.touches.length !== 1) return hide();
    nativeTouch = true;
    follow(event.touches[0], true);
  };
  window.addEventListener('touchstart', touch, passive);
  window.addEventListener('touchmove', touch, passive);
  window.addEventListener('touchend', endTouch, passive);
  window.addEventListener('touchcancel', hide, passive);
  window.addEventListener('blur', hide);
  window.addEventListener('pagehide', hide);
  document.addEventListener('visibilitychange', hide);
  disabled.addEventListener('change', hide);
}
installPointerGlow();
