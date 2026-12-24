'use strict';
const $ = selector => document.querySelector(selector);
const menu = $('#menu');
const menuLinks = Array.from(menu.querySelectorAll('a'));
const isHome = document.body.classList.contains('landing');
const sections = isHome ? menuLinks.map(a => $(a.hash)) : [];
let frame = 0;
function updateNav() {
  frame = 0;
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
  const headline=$('#hero-title');
  const measureTitle=()=>{
    const tall=matchMedia('(max-aspect-ratio: 6/7)').matches;
    const first=headline.firstElementChild, last=headline.lastElementChild;
    const span=tall?first.offsetWidth:headline.offsetWidth;
    const scale=(document.documentElement.clientWidth*(tall ? .908 : .934))/span;
    headline.style.setProperty('--fit',scale);
    if(tall) last.style.setProperty('--widen', first.offsetWidth / last.offsetWidth);
  };
  measureTitle();
  document.fonts.ready.then(measureTitle);
  window.addEventListener('resize',measureTitle,{passive:true});
  const offers=Array.from(document.querySelectorAll('.offer'));
  const photos=Array.from(document.querySelectorAll('#service-photo img'));
  for (const offer of offers) {
    offer.addEventListener('toggle', () => {
      if (!offer.open) return;
      for (const other of offers) if(other!==offer)other.open=false;
      photos.forEach((photo,i)=>photo.classList.toggle('shown', i===Number(offer.dataset.id)));
    });
  }
}
const form=$('#enquiry');
const {service,requirement}=form.elements;
const statusLine=$('.note');
const fallback=$('.fallback');
const original=statusLine.textContent;
const destination=$('#email').textContent.trim();
const copy=$('#copy');
copy.hidden=false;
function hint(){requirement.placeholder=service.selectedOptions[0].dataset.hint}
hint();
service.addEventListener('change',hint);
form.addEventListener('input',event=>{
  event.target.setCustomValidity('');
  fallback.hidden=true;
  statusLine.textContent=original;
});
function draft(){
  const data = new FormData(form);
  const name=data.get('name').trim();
  const subject='Enquiry about '+service.value;
  const body=['Hello Garden Agencies,','',requirement.value.trim(),'','Service: '+service.value,'Name: '+name,'Email: '+data.get('email').trim()].join('\r\n');
  return {subject,body};
}
function validate(){
  for(const field of [form.elements.namedItem('name'),requirement]){
    field.setCustomValidity(field.value.trim() ? '' : 'Please fill in this field.');
  }
  return form.reportValidity();
}
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!validate())return;
  const {subject,body}=draft();
  statusLine.textContent='Send the draft from your email app. If it did not open, copy your enquiry and email '+destination+'.';
  location.href='mailto:'+destination+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
});
copy.addEventListener('click',async()=>{
  if(!validate())return;
  const {subject,body}=draft();
  const text=subject+'\n\n'+body;
  try{
    await navigator.clipboard.writeText(text);
    statusLine.textContent='Enquiry copied. Paste it into an email to '+destination+'.';
  }catch{
    fallback.hidden=false;
    fallback.value=text;
    fallback.focus();
    fallback.select();
    statusLine.textContent='Copy the selected text below and email it to '+destination+'.';
  }
});
