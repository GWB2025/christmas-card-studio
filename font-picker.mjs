import {readFont} from './handwriting.mjs?v=7';

async function withStore(mode,action){
  const db=await new Promise((resolve,reject)=>{
    const request=indexedDB.open('winter-post-fonts',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('fonts');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('fonts',mode);
      tx.oncomplete=()=>resolve();
      tx.onabort=tx.onerror=()=>reject(tx.error||Error('Font storage is unavailable.'));
      action(tx.objectStore('fonts'));
    });
  }finally{db.close();}
}

export function setupFontPicker(state,faces,onChange,announce){
  const el=id=>document.getElementById(id);
  const fields=[...document.querySelectorAll('select[data-font]')];
  const info=el('font-status'), fileInput=el('font-file');
  const names=new Map();
  let target=null,installed=[];
  for(const field of fields){
    field.addEventListener('change',()=>{
      if(field.value==='import'){
        field.value=state[field.id];
        chooseFiles(field);
      }else{
        state[field.id]=field.value;
        onChange();
      }
    });
  }
  function refresh(){
    const entries=[...names].sort((a,b)=>a[1].localeCompare(b[1]));
    for(const field of fields){
      field.querySelectorAll('[data-library]').forEach(option=>option.remove());
      function option(label,value){
        const item=new Option(label,value);
        item.dataset.library='';field.add(item);
      }
      for(const [id,name] of entries) option(name,id);
      const selected=state[field.id];
      if(![...field.options].some(o=>o.value===selected)){
        const label=selected===state.fontId?state.fontName:'';
        option((label||'Saved font')+' · re-import if unavailable',selected);
      }
      option('Import a font…','import');
      field.value=selected;
    }
    el('font-list').textContent=entries.map(([,name])=>name).join(' · ');
  }
  function chooseFiles(field){
    target=field;
    fileInput.click();
  }
  function report(message){
    info.textContent=message;
    announce(message);
  }
  function register(id,bytes,filename){
    const face=readFont(bytes,filename,window.opentype);
    face.line('Aa',5);
    faces.set(id,face);
    names.set(id,face.name||filename);
    return face;
  }
  const ready=withStore('readonly',store=>{
    const cursor=store.openCursor();
    cursor.onsuccess=()=>{
      const item=cursor.result;
      if(!item) return;
      try{register(item.key,item.value.bytes,item.value.filename);}
      catch{/* Other fonts remain available when an old record cannot be read. */}
      item.continue();
    };
  }).catch(()=>{info.textContent='Fonts imported in this session may need to be chosen again on your next visit.';})
    .then(()=>{refresh();onChange();});
  refresh();

  async function importFiles(files,field){
    await ready;
    const imported=[], failed=[];
    let first='', temporary=false;
    info.textContent='Reading fonts…';
    for(const file of files){
      try{
        const bytes=await file.arrayBuffer();
        const digest=await crypto.subtle.digest('SHA-256',bytes);
        const id=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
        const face=register(id,bytes,file.name);
        first||=id;
        imported.push(face.name+' ('+(face.kind==='stroke'?'single-line':'outline')+')');
        try{await withStore('readwrite',store=>store.put({bytes,filename:file.name},id));}
        catch{temporary=true;}
      }catch{failed.push(file.name);}
    }
    if(first && field) state[field.id]=first;
    refresh();onChange();
    const summary=[];
    if(imported.length) summary.push('Available in the font menus: '+imported.join(', ')+'.');
    if(failed.length) summary.push('Could not read '+failed.join(', ')+'. Choose a TTF, OTF or single-line SVG font.');
    if(temporary) summary.push('Choose the file again after reloading this browser.');
    report(summary.join(' '));
  }
  el('file-trigger').addEventListener('click',()=>chooseFiles(null));
  fileInput.addEventListener('change',()=>{
    const files=[...fileInput.files], field=target;
    fileInput.value='';target=null;
    if(files.length) importFiles(files,field);
  });
  const listButton=el('list-fonts'),list=el('installed-font');
  listButton.hidden=typeof window.queryLocalFonts!=='function';
  listButton.addEventListener('click',async()=>{
    try{
      installed=(await window.queryLocalFonts()).slice().sort((a,b)=>a.fullName.localeCompare(b.fullName));
      if(!installed.length) throw Error();
      list.replaceChildren(new Option('Select an installed font…',''));
      installed.forEach((f,i)=>list.add(new Option(f.fullName,String(i))));
      list.hidden=false;list.focus();
    }catch{report('Installed fonts are unavailable. Use Import font files to choose a font from your Mac.');}
  });
  list.addEventListener('change',()=>{
    if(list.value==='') return;
    const f=installed[Number(list.value)];
    list.value='';
    importFiles([{name:f.postscriptName+'.otf',arrayBuffer:async()=>(await f.blob()).arrayBuffer()}],null);
  });
}
