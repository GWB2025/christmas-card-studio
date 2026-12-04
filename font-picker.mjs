import {readFont} from './handwriting.mjs';

function database(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('winter-post-fonts',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('fonts');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function stored(id,record){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('fonts',record?'readwrite':'readonly');
    const store=tx.objectStore('fonts');
    const request=record?store.put(record,id):store.get(id);
    tx.oncomplete=()=>{db.close();resolve(request.result);};
    tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||Error('Font storage is unavailable.'));};
  });
}
export function setupFontPicker(state,onChange){
  const el=id=>document.getElementById(id), style=el('noteFont'), info=el('font-status');
  const custom=style.querySelector('option[value=custom]');
  let face=null,version=0,available=[];
  function showChoice(){
    custom.disabled=!state.fontId;
    custom.textContent=state.fontName||'Imported handwriting';
    style.value=state.noteFont;
  }
  function description(){
    if(state.noteFont!=='custom') return 'Single-line script draws each stroke once.';
    if(!face) return 'Choose the font again to draw your saved note.';
    return face.kind==='stroke'?'Single-line font · the pen follows each handwriting stroke.':'Outline font · the pen traces the edges of the letters.';
  }
  showChoice();info.textContent=description();
  style.addEventListener('change',()=>{
    state.noteFont=style.value;
    info.textContent=description();onChange(face);
  });
  async function importFile(getBytes,filename){
    const current=++version;
    info.textContent='Reading the font…';
    try{
      const bytes=await getBytes();
      if(current!==version) return;
      const parsed=readFont(bytes,filename,window.opentype);
      parsed.line('Aa',5);
      const hash=await crypto.subtle.digest('SHA-256',bytes);
      const id=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
      if(current!==version) return;
      face=parsed;state.fontId=id;state.fontName=parsed.name;state.noteFont='custom';
      showChoice();info.textContent=description();onChange(face);
      try{await stored(id,{bytes,filename});}
      catch{if(current===version) info.textContent=description()+' Choose the file again after reloading this browser.';}
    }catch(err){
      if(current===version) info.textContent='Could not use that font. Choose a TTF, OTF or single-line SVG font. '+(err.message||'');
    }
  }
  el('font-file').addEventListener('change',e=>{
    const file=e.target.files[0];e.target.value='';
    if(file) importFile(()=>file.arrayBuffer(),file.name);
  });
  const listButton=el('list-fonts'), list=el('installed-font');
  listButton.hidden=typeof window.queryLocalFonts!=='function';
  listButton.addEventListener('click',async()=>{
    try{
      const choices=await window.queryLocalFonts();
      available=choices.slice().sort((a,b)=>a.fullName.localeCompare(b.fullName));
      if(!available.length) throw Error('No fonts were returned.');
      list.replaceChildren(new Option('Select an installed font…',''));
      available.forEach((f,i)=>list.add(new Option(f.fullName,String(i))));
      list.hidden=false;list.focus();info.textContent='Select the handwriting font you want to plot.';
    }catch{info.textContent='Installed fonts are unavailable. Use Choose font file to open a local TTF, OTF or SVG font.';}
  });
  list.addEventListener('change',()=>{
    if(list.value==='') return;
    const font=available[Number(list.value)];
    importFile(async()=>(await font.blob()).arrayBuffer(),font.postscriptName+'.otf');
    list.value='';
  });
  if(state.fontId){
    const current=version;
    stored(state.fontId).then(record=>{
      if(current!==version||!record) return;
      face=readFont(record.bytes,record.filename,window.opentype);
      info.textContent=description();onChange(face);
    }).catch(()=>{if(current===version) info.textContent=description();});
  }
}
