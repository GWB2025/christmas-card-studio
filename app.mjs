import {createCard, DEFAULTS, DESIGNS, PALETTES, ROLE_NAMES, renderSVG, sanitise, colourName} from './studio.mjs';

const byId=id=>document.getElementById(id);
const key='winter-post.card.v1';
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
let state=sanitise(DEFAULTS), card;
try {state=sanitise(JSON.parse(localStorage.getItem(key)));} catch { /* Browsing without persistent storage is supported. */ }
let statusTimer;
function announce(message) {
  clearTimeout(statusTimer);
  byId('status').textContent=message;
  statusTimer=setTimeout(()=>{byId('status').textContent='';},3000);
}
function save() {
  try { localStorage.setItem(key,JSON.stringify(state)); } catch { /* The current session remains editable. */ }
}
function swatch(colour) {
  const dot=document.createElement('span');
  dot.className='dot'; dot.style.setProperty('--swatch',colour); dot.setAttribute('aria-hidden','true');
  return dot;
}
function setupLibrary(){
  for(const [id,design] of Object.entries(DESIGNS)){
    const button=document.createElement('button');
    button.className='tile'; button.dataset.design=id;
    const miniature=createCard({...DEFAULTS,design:id,border:false,greeting:'',subtitle:'',size:150,width:1});
    const image=new DOMParser().parseFromString(renderSVG(miniature),'image/svg+xml').documentElement;
    image.setAttribute('viewBox',id==='wreath'||id==='snowflake'?'30 9 90 90':'14 9 122 90');
    image.removeAttribute('width'); image.removeAttribute('height'); image.setAttribute('aria-hidden','true');
    button.append(document.importNode(image,true),document.createTextNode(design.name));
    button.addEventListener('click',()=>{state.design=id; update();});
    byId('designs').append(button);
  }
}
function setupPalette(){
  const select=byId('palette');
  for(const [id,p] of Object.entries(PALETTES)) select.add(new Option(p.name,id));
  const custom=new Option('Custom palette','custom'); custom.disabled=true; select.add(custom);
  ROLE_NAMES.forEach((role,i)=>{
    const label=document.createElement('label'), input=document.createElement('input');
    label.className='ink'; input.type='color'; input.setAttribute('aria-label',role+' pen colour');
    input.addEventListener('input',()=>{state.colours[i]=input.value;update();});
    label.append(swatch(state.colours[i]),document.createTextNode(role),input);
    byId('inks').append(label);
  });
  select.addEventListener('change',()=>{
    if(PALETTES[select.value]) {state.colours=[...PALETTES[select.value].colours];update();}
  });
}
function update(){
  card=createCard(state);
  byId('art').innerHTML=renderSVG(card);
  byId('art').setAttribute('aria-label',DESIGNS[state.design].name+' card. '+state.greeting+' '+state.subtitle);
  byId('active-title').textContent=DESIGNS[state.design].name;
  byId('count').textContent=card.layers.length+(card.layers.length===1?' pen pass':' pen passes');
  byId('dimension').textContent=state.size+' mm';
  byId('dots').replaceChildren(...card.layers.map(l=>swatch(l.colour)));
  const preset=Object.entries(PALETTES).find(([,p])=>p.colours.every((c,i)=>c===state.colours[i]));
  byId('palette').value=preset?preset[0]:'custom';
  [...byId('inks').children].forEach((label,i)=>{
    const colour=state.colours[i];
    label.title=ROLE_NAMES[i]+' · '+colourName(colour)+' · Change pen colour';
    label.querySelector('input').value=colour;
    label.querySelector('.dot').style.setProperty('--swatch',colour);
  });
  for(const b of byId('designs').children) b.setAttribute('aria-pressed',String(b.dataset.design===state.design));
  const note=byId('text-note'); note.hidden=!card.missing.length;
  note.textContent=card.missing.length?'Shown as ? in this alphabet: '+card.missing.join(' '):'';
  save();
}
function download(colour){
  const layer=card.layers.find(l=>l.colour===colour);
  const part=layer?'pen-'+(card.layers.indexOf(layer)+1)+'-'+layer.name.replace('#','').replaceAll(' ','-').toLowerCase():'all-pens';
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([renderSVG(card,colour)],{type:'image/svg+xml;charset=utf-8'}));
  link.href=url; link.download='winter-post-'+state.design+'-'+card.size+'mm-'+part+'.svg';
  document.body.append(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  const message=layer?layer.name+' SVG downloaded':'Complete card SVG downloaded';
  // Dialogs are in the top layer, so give feedback inside the open dialog as well.
  byId('export-result').textContent=message;
  announce(message);
}
function openExport(){
  for(const id of ['size','width']){
    const input=byId(id);
    if(!input.checkValidity()){
      input.closest('details').open=true; input.reportValidity(); input.focus(); return;
    }
  }
  byId('export-result').textContent='';
  byId('export-spec').textContent=DESIGNS[state.design].name+' · '+card.size+' × '+card.size+' mm';
  const list=byId('passes');list.replaceChildren();
  card.layers.forEach((layer,i)=>{
    const button=document.createElement('button'), number=document.createElement('span');
    number.className='pass-num'; number.textContent=String(i+1).padStart(2,'0');
    button.className='pass'; button.setAttribute('aria-label','Download '+layer.name+' pen pass');
    button.append(number,swatch(layer.colour),document.createTextNode(layer.name));button.insertAdjacentHTML('beforeend',icon('download'));
    button.addEventListener('click',()=>download(layer.colour));list.append(button);
  });
  byId('export-dialog').showModal();
}
setupLibrary();setupPalette();
for(const id of ['greeting','subtitle','style','size','width']){
  const input=byId(id);
  input.value=state[id];
  if(input.type==='number') input.required=true;
  input.addEventListener('input',()=>{
    if(!input.checkValidity()) return;
    state[id]=input.type==='number'?input.valueAsNumber:input.value;update();
  });
}
byId('border').checked=state.border;
byId('border').addEventListener('change',event=>{state.border=event.target.checked;update();});
byId('guides').addEventListener('click',()=>{
  byId('guides').setAttribute('aria-pressed',String(byId('art').classList.toggle('guided')));
});
byId('open-export').addEventListener('click',openExport);
byId('whole').addEventListener('click',()=>download(null));
document.querySelector('.guide-trigger').addEventListener('click',()=>byId('guide-dialog').showModal());
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    const b=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) dialog.close();
  });
}
update();
