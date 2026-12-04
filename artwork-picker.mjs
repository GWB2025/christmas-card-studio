import {readArtwork} from './svg-import.mjs?v=10';

function artStore(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('winter-post-artwork',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('panels');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
export function setupArtworkPicker(onChange){
  const el=id=>document.getElementById(id);
  const input=el('art-file'),status=el('art-status'),remove=el('remove-art');
  let sequence=0,changed=false;
  const db=artStore();
  async function access(mode,action){
    const database=await db;
    return new Promise((resolve,reject)=>{
      const tx=database.transaction('panels',mode),request=action(tx.objectStore('panels'));
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=tx.onerror=()=>reject(tx.error||Error('Artwork storage is unavailable.'));
    });
  }
  function show(record,art){
    remove.hidden=!record;
    el('art-size-control').hidden=!record;
    el('art-filename').textContent=record?.name||'';
    onChange(art,record?.name||'');
  }
  access('readonly',store=>store.get('inside-left')).then(record=>{
    if(!changed && record){
      try{show(record,readArtwork(record.source));}
      catch{status.textContent='The saved artwork could not be restored. Import the SVG again.';}
    }
  }).catch(()=>{});
  el('import-art').addEventListener('click',()=>input.click());
  input.addEventListener('change',async()=>{
    const file=input.files[0];
    input.value='';
    if(!file) return;
    const version=++sequence;
    status.textContent='Reading artwork…';
    try{
      if(file.size>8*1024*1024) throw Error('Choose an SVG file of 8 MB or less.');
      const source=await file.text();
      if(version!==sequence) return;
      const art=readArtwork(source),record={name:file.name,source};
      changed=true;show(record,art);
      status.textContent='Artwork imported.';
      try{await access('readwrite',store=>store.put(record,'inside-left'));}
      catch{if(version===sequence) status.textContent='Artwork is ready to export. Import it again after closing this browser.';}
    }catch(error){if(version===sequence) status.textContent='Could not import '+file.name+'. '+error.message;}
  });
  remove.addEventListener('click',async()=>{
    const version=++sequence;
    changed=true;show(null,null);status.textContent='Artwork removed.';
    try{await access('readwrite',store=>store.delete('inside-left'));}
    catch{if(version===sequence) status.textContent='Artwork cleared for this session. Browser storage is unavailable.';}
  });
}
