import {createCard, DEFAULTS, GRANDAD_LICENCE, DESIGNS, LEFT_DESIGNS, PALETTES, ROLE_NAMES, frontAnimal, renderSVG, sanitise, colourName} from './studio.mjs?v=21';
import {createBack, createAnswer, createInside, createEnvelope, SUGGESTIONS} from './inside.mjs?v=21';
import {NOTICES,PUZZLES} from './puzzle-book.mjs?v=21';
import {PRINTS} from './prints.mjs';
import {setupFontPicker} from './font-picker.mjs?v=7';

import {createLeft} from './artwork.mjs?v=15';
import {setupArtworkPicker} from './artwork-picker.mjs?v=12';

const byId=id=>document.getElementById(id);
const key='winter-post.card.v1';
const icon=name=>'<svg class="ico" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
let state=sanitise(DEFAULTS), card;
try {state=sanitise(JSON.parse(localStorage.getItem(key)));} catch { /* Browsing without persistent storage is supported. */ }
let statusTimer;
const faces=new Map();
let leftArt=null,leftName='';
const panelNames={front:'Card front','inside-left':'Inside left',inside:'Inside right',back:'Card back',envelope:'Envelope'};
const panelFromHash=()=>({'#inside-left':'inside-left','#inside':'inside','#back':'back','#envelope':'envelope'}[location.hash]||'front');
let panel=panelFromHash();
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
    const miniature=createCard({...DEFAULTS,design:id,border:false,greeting:'',subtitle:'',cardWidth:150,cardHeight:150,width:1});
    const image=new DOMParser().parseFromString(renderSVG(miniature),'image/svg+xml').documentElement;
    image.setAttribute('viewBox',id==='wreath'||id==='snowflake'?'30 9 90 90':'14 9 122 90');
    image.removeAttribute('width'); image.removeAttribute('height'); image.setAttribute('aria-hidden','true');
    button.append(document.importNode(image,true),document.createTextNode(design.name));
    button.addEventListener('click',()=>{state.design=id; update();});
    byId('matching-joke').before(button);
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
  let fontError='';
  const inside=panel==='inside';
  const left=panel==='inside-left';
  const envelope=panel==='envelope';
  const kind=state.leftDesign;
  const draw={front:createCard,'inside-left':(input,fonts)=>createLeft(input,leftArt,fonts),inside:createInside,back:createBack,envelope:createEnvelope}[panel];
  try{card=draw(state,faces);}
  catch(error){
    if(!faces.size) throw error;
    card=draw(state);
    fontError='A selected font could not draw this text. Choose another font to export.';
  }
  const puzzle=PUZZLES[state.backPuzzle];
  const title={front:card.title,'inside-left':kind==='import' && leftName?leftName:LEFT_DESIGNS[kind],inside:'Inside message',back:puzzle?.title??'Card back lettering',envelope:'Envelope label'}[panel];
  for(const id of Object.keys(panelNames)){
    byId(id+'-controls').hidden=id!==panel;
    byId('show-'+id).setAttribute('aria-pressed',String(id===panel));
  }
  byId('art').classList.toggle('inside',inside);
  byId('art').classList.toggle('inside-left',left);
  const leftHandwriting=kind==='ticket'||kind==='drawing';
  byId('font-library').hidden=left && !leftHandwriting;
  byId('pen-palette').hidden=left && kind==='import';
  if(left){
    byId('left-ticket-controls').hidden=kind!=='ticket';
    byId('left-map-controls').hidden=kind!=='route';
    byId('left-upload-controls').hidden=kind!=='import' && kind!=='drawing';
    byId('left-caption-controls').hidden=kind!=='drawing';
    byId('left-font-controls').hidden=!leftHandwriting;
    byId('art-size-control').hidden=!card.layers.length;
  }
  byId('left-scale-label').textContent=state.leftScale+'%';
  byId('preview-title').textContent=envelope?'Envelope preview':'Card preview';
  byId('editor-title').textContent=envelope?'Envelope editor':'Card editor';
  byId('settings-title').textContent=envelope?'Pen settings':'Card & pen settings';
  byId('folded-stock').hidden=envelope;
  byId('border-control').hidden=envelope;
  if(envelope){
    byId('copy-recipient').hidden=!state.recipient.trim() || !!state.envelopeText.trim();
    byId('envelope-ink').textContent='Label pen · '+colourName(state.colours[3])+' (Detail)';
  }
  byId('art').parentElement.style.maxWidth=envelope?Math.round(470*card.cardWidth/card.cardHeight)+'px':'';
  byId('art').style.aspectRatio=card.cardWidth+' / '+card.cardHeight;
  byId('art').innerHTML=renderSVG(card);
  const printLabel=state.inkPrint==='none'?'':'. '+PRINTS[state.inkPrint].label;
  const description={
    front:title+' card. '+state.greeting+' '+state.subtitle,
    'inside-left':'Inside left. '+title+(kind==='drawing' && leftName?'. '+leftName:''),
    inside:'Inside right. '+[state.recipient,state.insideGreeting,state.personalNote].filter(Boolean).join(' ')+printLabel,
    envelope:'Envelope. '+state.envelopeText,
    back:['Card back.',state.backTop,puzzle?.title??state.backMiddle,state.backBottom,state.backLicenceEnabled?state.backLicence:''].filter(Boolean).join(' ')
  };
  byId('art').setAttribute('aria-label',description[panel]);
  byId('active-title').textContent=title;
  byId('panel-caption').textContent=panelNames[panel];
  byId('open-export').disabled=!card.layers.length||Boolean(card.fontNeeded);
  if(panel==='back'){
    byId('view-solution').hidden=!puzzle;
    byId('backMiddle').closest('label').hidden=!!puzzle;
    byId('puzzle-help').textContent=puzzle?
      (state.backMiddle.trim()?'Choose “No puzzle” to restore your middle message. ':'')+
      'The card uses one pen. Download the answer separately under “View solution”.':
      'Choose a Sudoku, mini cryptic, word search or maze for the recipient to solve.';
    byId('back-licence-fields').hidden=!state.backLicenceEnabled;
    const notice=NOTICES.find(n=>n.text===state.backLicence);
    byId('back-notice').value=notice?.text??'';
    if(!notice) state.backOwn=state.backLicence;
    byId('restore-licence').disabled=state.backLicence===GRANDAD_LICENCE;
  }
  if(inside){
    byId('recipient-example').hidden=Boolean(state.recipient.trim());
    for(const button of byId('print-choices').children) button.setAttribute('aria-pressed',String(button.value===state.inkPrint));
    const noteRole=[state.recipient.trim()?'Recipient':'','Note',state.inkPrint==='none'?'':'icon'].filter(Boolean).join(' / ');
    const inkLabels=[['Greeting',state.colours[2]],[noteRole,state.colours[3]]].map(([role,colour])=>{
      const label=document.createElement('span');
      label.append(swatch(colour),document.createTextNode(role+' · '+colourName(colour)));
      return label;
    });
    byId('inside-inks').replaceChildren(...inkLabels);
  }
  const messages=[];
  if(card.fontNeeded) messages.push(fontError||'A selected font is unavailable. Import it again or choose another font to export.');
  else if(left && !card.layers.length && kind==='drawing') messages.push('Import a child’s drawing as an SVG to add the keepsake.');
  else if(envelope && !card.layers.length) messages.push('Enter a name, address or message to export the envelope.');
  else if(!card.layers.length && !left) messages.push(inside?'Add a recipient, greeting, note or sign-off icon to export this panel.':'Add a message, puzzle or small print to export the back.');
  if(card.puzzleScale<.8 || card.puzzleScale && card.width>.6*card.puzzleScale)
    messages.push('Fine puzzle details may be hard to read. Try a finer pen or leave more room for the puzzle.');
  if(card.missing.length) messages.push('Characters unavailable in this font: '+card.missing.join(' '));
  if(card.scale<.98) messages.push('Lettering reduced to '+Math.round(card.scale*100)+'% to fit the panel.');
  const warning=byId(panel==='front'?'text-note':panel+'-note');
  warning.textContent=messages.join(' ');
  warning.hidden=!messages.length;
  byId('count').textContent=card.layers.length+(card.layers.length===1?' pen pass':' pen passes');
  byId('dimension').textContent=card.cardWidth+' × '+card.cardHeight+' mm';
  byId('dots').replaceChildren(...card.layers.map(l=>swatch(l.colour)));
  const preset=Object.entries(PALETTES).find(([,p])=>p.colours.every((c,i)=>c===state.colours[i]));
  byId('palette').value=preset?preset[0]:'custom';
  [...byId('inks').children].forEach((label,i)=>{
    const colour=state.colours[i];
    label.title=ROLE_NAMES[i]+' · '+colourName(colour)+' · Change pen colour';
    label.querySelector('input').value=colour;
    label.querySelector('.dot').style.setProperty('--swatch',colour);
  });
  for(const b of byId('designs').querySelectorAll('[data-design]')) b.setAttribute('aria-pressed',String(b.dataset.design===state.design));
  const joke=DESIGNS[state.design].joke;
  byId('matching-joke').hidden=!joke;
  byId('matching-joke').textContent=state.insideGreeting===joke?'View joke inside':'Use matching joke inside';
  save();
}
const exportUrls=[];
function attachSVG(link,data,filename){
  const url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml;charset=utf-8'}));
  exportUrls.push(url);
  link.href=url;
  link.download=filename;
}
function clearDownloads(){
  for(const url of exportUrls.splice(0)) URL.revokeObjectURL(url);
}
function prepareDownload(link,layer=null){
  const part=layer?'pen-'+(card.layers.indexOf(layer)+1)+'-'+layer.name.replace('#','').replaceAll(' ','-').toLowerCase():'all-pens';
  let side=panel==='front'?'':'-'+panel;
  if(panel==='inside-left' && state.leftDesign!=='import') side+='-'+state.leftDesign;
  if(panel==='back' && state.backPuzzle!=='none') side+='-'+state.backPuzzle;
  const subject=panel==='envelope'?'envelope':state.design+side;
  attachSVG(link,renderSVG(card,layer?.colour),'winter-post-'+subject+'-'+card.cardWidth+'x'+card.cardHeight+'mm-'+part+'.svg');
  link.onclick=()=>{
    const message='Download requested · '+(layer?layer.name:panelNames[panel]);
    byId('export-result').textContent=message;
    announce(message);
  };
}
function openExport(){
  const dimensions=panel==='envelope'?['envelopeWidth','envelopeHeight','envelopeSize']:['cardWidth','cardHeight'];
  for(const id of [...dimensions,'width']){
    const input=byId(id);
    if(!input.checkValidity()){
      const section=input.closest('details');
      if(section) section.open=true;
      input.focus(); input.reportValidity(); return;
    }
  }
  clearDownloads();
  prepareDownload(byId('whole'));
  byId('export-result').textContent='';
  byId('export-panel-name').textContent=panelNames[panel]+' · all pens';
  byId('export-spec').textContent=(panel==='inside-left'?LEFT_DESIGNS[state.leftDesign]:panel==='front'?DESIGNS[state.design].name:panel==='back' && card.title?card.title:panelNames[panel])+' · '+card.cardWidth+' × '+card.cardHeight+' mm';
  const list=byId('passes');list.replaceChildren();
  card.layers.forEach((layer,i)=>{
    const button=document.createElement('a'), number=document.createElement('span');
    number.className='pass-num'; number.textContent=String(i+1).padStart(2,'0');
    button.className='pass'; button.setAttribute('aria-label','Download '+layer.name+' pen pass');
    button.append(number,swatch(layer.colour),document.createTextNode(layer.name));button.insertAdjacentHTML('beforeend',icon('download'));
    prepareDownload(button,layer);list.append(button);
  });
  byId('export-dialog').showModal();
}
setupLibrary();setupPalette();
for(const [id,name] of Object.entries(LEFT_DESIGNS)) byId('leftDesign').add(new Option(name,id));
for(const [id,print] of Object.entries(PRINTS)){
  const button=document.createElement('button');
  button.type='button';button.value=id;button.className='print-choice';
  if(print.paths.length){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox',[-print.width/2-1,-1,print.width+2,print.height+2].join(' '));
    svg.setAttribute('aria-hidden','true');
    for(const path of print.paths){
      const line=document.createElementNS(ns,'polyline');
      line.setAttribute('points',path.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' '));
      svg.append(line);
    }
    button.append(svg);
  }
  button.append(document.createTextNode(print.label));
  button.addEventListener('click',()=>{state.inkPrint=id;update();});
  byId('print-choices').append(button);
}
for(const {label,message} of SUGGESTIONS) byId('suggestion').add(new Option(label,message));
byId('matching-joke').addEventListener('click',()=>{
  const message=DESIGNS[state.design].joke;
  if(!message) return;
  state.insideGreeting=message;
  byId('insideGreeting').value=byId('suggestion').value=message;
  byId('show-inside').click();
  byId('suggestion').focus();
});
byId('suggestion').addEventListener('change',e=>{
  const selected=SUGGESTIONS.find(s=>s.message===e.target.value);
  if(!selected) return;
  state.insideGreeting=selected.message;
  byId('insideGreeting').value=selected.message;
  // Pair the artwork only on a deliberate menu choice, so a later change
  // of front survives editing, switching panels and reopening a saved card.
  if(selected.front) state.design=selected.front;
  update();
  if(selected.front) announce('Card front set to “'+DESIGNS[selected.front].name+'”.');
  const animal=frontAnimal(state);
  if(animal) announce(animal==='dog'?'Dog with a twig added to the card front.':'Rabbit added to the card front.');
});
for(const id of Object.keys(panelNames)){
  byId('show-'+id).addEventListener('click',()=>{
    panel=id;
    history.replaceState(null,'',id==='front'?'#workbench':'#'+id);
    update();
  });
}
window.addEventListener('hashchange',()=>{panel=panelFromHash();update();});
setupFontPicker(state,faces,update,announce);
setupArtworkPicker((art,name)=>{leftArt=art;leftName=name;if(panel==='inside-left') update();});
byId('recipient-example').addEventListener('click',()=>{
  const input=byId('recipient');
  input.value=input.placeholder;
  state.recipient=input.value;
  update();input.focus();
});
byId('copy-recipient').addEventListener('click',()=>{
  state.envelopeText=state.recipient;
  byId('envelopeText').value=state.envelopeText;
  update();byId('envelopeText').focus();
});
for(const id of ['envelopeText','envelopeWidth','envelopeHeight','envelopeSize','envelopeAlign','greeting','subtitle','cardWidth','cardHeight','width','recipient','insideGreeting','personalNote','noteSize','leftScale','leftDesign','ticketPassengers','ticketInspector','routeStart','routeMiddle','routeEnd','drawingCaption','backTop','backMiddle','backBottom','backLicence']){
  const input=byId(id);
  input.value=state[id];
  if(input.type==='number') input.required=true;
  input.addEventListener('input',()=>{
    if(!input.checkValidity()) return;
    state[id]=input.type==='number'||input.type==='range'?input.valueAsNumber:id==='noteSize'?Number(input.value):input.value;
    if(id==='insideGreeting') byId('suggestion').value=SUGGESTIONS.some(s=>s.message===input.value)?input.value:'';
    update();
  });
}
byId('suggestion').value=SUGGESTIONS.some(s=>s.message===state.insideGreeting)?state.insideGreeting:'';
for(const [id,puzzle] of Object.entries(PUZZLES)) byId('backPuzzle').add(new Option(puzzle.title,id));
byId('backPuzzle').value=state.backPuzzle;
byId('backPuzzle').addEventListener('change',event=>{
  state.backPuzzle=event.target.value;
  update();
});
byId('view-solution').addEventListener('click',()=>{
  const puzzle=PUZZLES[state.backPuzzle];
  if(!puzzle) return;
  const answer=createAnswer(state),svg=renderSVG(answer);
  byId('answer-heading').textContent='Solution · '+puzzle.title;
  byId('solution-art').innerHTML=svg;
  byId('solution-art').setAttribute('aria-label',answer.title);
  const parsing=byId('solution-parsing');
  parsing.replaceChildren();
  puzzle.clues?.forEach(({number,answer,explanation},i)=>{
    const row=document.createElement('p'),name=document.createElement('strong');
    name.textContent=number+(i<3?' across':' down')+' · '+answer;
    row.append(name,' — '+explanation);
    parsing.append(row);
  });
  clearDownloads();
  attachSVG(byId('answer-download'),svg,'winter-post-'+state.backPuzzle+'-solution-'+answer.cardWidth+'x'+answer.cardHeight+'mm.svg');
  byId('solution-dialog').showModal();
  byId('solution-dialog').scrollTop=0;
});
for(const notice of NOTICES) byId('back-notice').add(new Option(notice.label,notice.text));
function setNotice(text){
  state.backLicence=text;
  byId('backLicence').value=text;
  update();
}
byId('back-notice').addEventListener('change',event=>setNotice(event.target.value||state.backOwn));
byId('backLicenceEnabled').checked=state.backLicenceEnabled;
byId('backLicenceEnabled').addEventListener('change',event=>{
  state.backLicenceEnabled=event.target.checked;update();
});
byId('restore-licence').addEventListener('click',()=>{
  setNotice(GRANDAD_LICENCE);
  announce('Grandad’s original licence restored.');
});
byId('border').checked=state.border;
byId('border').addEventListener('change',event=>{state.border=event.target.checked;update();});
byId('guides').addEventListener('click',()=>{
  byId('guides').setAttribute('aria-pressed',String(byId('art').classList.toggle('guided')));
});
byId('open-export').addEventListener('click',openExport);
document.querySelector('.guide-trigger').addEventListener('click',()=>byId('guide-dialog').showModal());
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    const b=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) dialog.close();
  });
}
update();
