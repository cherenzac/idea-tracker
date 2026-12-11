'use strict';
(function(root){
 const KEY='ideavision.saved-sparks.v1',PAGE_SIZE=12;
 const BUILD_ORDER=['An evening','A weekend','1–2 weeks'];
 const titleOrder=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
 function sortIdeas(items,mode){
  // Catalog additions are appended; reverse a copy, never the source or saved IDs.
  if(mode==='newest')return [...items].reverse();
  if(mode==='title')return [...items].sort((a,b)=>titleOrder.compare(a.title,b.title));
  const rank=idea=>{const i=BUILD_ORDER.indexOf(idea.buildTime);return i===-1?BUILD_ORDER.length:i;};
  if(mode==='build-time')return [...items].sort((a,b)=>rank(a)-rank(b));
  return items;
 }
 function searchText(value){return String(value??'').toLowerCase().replace(/\s+/g,' ').trim();}
 // Only paired quotes group a phrase. An unfinished quote does not hide otherwise valid matches.
 function searchTerms(query){
  const terms=[];
  const words=text=>terms.push(...searchText(text.replace(/"/g,' ')).split(' ').filter(Boolean));
  let end=0;
  for(const match of String(query).matchAll(/"([^"]*)"/g)){
   words(String(query).slice(end,match.index));
   const phrase=searchText(match[1]);
   if(phrase)terms.push(phrase);
   end=match.index+match[0].length;
  }
  words(String(query).slice(end));
  return terms;
 }
 function matchesTerms(idea,terms){
  const fields=[idea.title,idea.description,idea.category,idea.difficulty].map(searchText);
  return terms.every(term=>fields.some(field=>field.includes(term)));
 }
 function filterIdeas(items,query,category,level,saved,onlySaved,buildTime='all'){
  const terms=searchTerms(query);
  return items.filter(p=>(category==='all'||p.category===category)&&(level==='all'||p.difficulty===level)
   &&(buildTime==='all'||p.buildTime===buildTime)&&(!onlySaved||saved.includes(p.id))
   &&(!terms.length||matchesTerms(p,terms)));
 }
 function cleanSaved(ids,items){return Array.isArray(ids)?[...new Set(ids)].filter(id=>items.some(p=>p.id===id)):[];}
 function safeSource(url){try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}}
 // Draw uniformly among unseen matches. Reset only when the ordered match IDs change.
 function createSurprisePicker(random=Math.random){
  let scope=[],seen=new Set(),last;
  function syncScope(found){
   const ids=found.map(p=>p.id);
   if(ids.length!==scope.length||ids.some((id,i)=>id!==scope[i])){scope=ids;seen=new Set();}
  }
  function pickFrom(found){
   syncScope(found);
   if(!found.length)return null;
   if(seen.size===found.length)seen.clear();
   const unseen=found.filter(p=>!seen.has(p.id));
   const pool=unseen.length>1?unseen.filter(p=>p.id!==last):unseen;
   const pick=pool[Math.floor(random()*pool.length)];
   seen.add(pick.id);last=pick.id;
   return pick;
  }
  pickFrom.remaining=found=>{
   syncScope(found);
   return scope.length-seen.size;
  };
  return pickFrom;
 }
 if(typeof module!=='undefined'){module.exports={filterIdeas,sortIdeas,cleanSaved,safeSource,createSurprisePicker,PAGE_SIZE};return;}
 const items=root.IdeaVisionExplore||[],el=id=>document.getElementById(id);
 const pickSurprise=createSurprisePicker();
 const categoryButtons=new Map();
 let category='all',page=0,saved=[];
 try{saved=cleanSaved(JSON.parse(localStorage.getItem(KEY)||'[]'),items);}catch{el('explore-message').textContent='Favorites are unavailable in this browser. You can still explore everything.';}
 function remember(){try{localStorage.setItem(KEY,JSON.stringify(saved));el('explore-message').textContent='Saved sparks updated on this device.';}catch{el('explore-message').textContent='Favorites work for this visit, but could not be saved on this device.';}}
 function matches(c=category){return filterIdeas(items,el('explore-search').value,c,el('explore-level').value,saved,el('explore-saved').checked,el('explore-time').value);}
 function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
 function render(focusedSaveId,featuredId){
  let saveFocus,featuredHeading;
  const acrossCategories=matches('all'),counts=new Map();
  for(const p of acrossCategories)counts.set(p.category,(counts.get(p.category)||0)+1);
  for(const [c,button] of categoryButtons){
   const label=c==='all'?'All sparks':c;
   const count=c==='all'?acrossCategories.length:counts.get(c)||0;
   const nextLabel=label+' ('+count+')';
   if(button.textContent!==nextLabel)button.textContent=nextLabel;
   button.setAttribute('aria-pressed',String(c===category));
  }
  const matched=category==='all'?acrossCategories:acrossCategories.filter(p=>p.category===category);
  const found=sortIdeas(matched,el('explore-sort').value),pages=Math.max(1,Math.ceil(found.length/PAGE_SIZE));page=Math.min(page,pages-1);
  el('explore-grid').replaceChildren();
  found.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).forEach(p=>{
   const card=node('article','spark-card');card.dataset.category=p.category;
   const top=node('div','spark-top');top.append(node('span','spark-number',String(items.indexOf(p)+1).padStart(2,'0')),node('span','spark-category',p.category));
   const title=node('h2','',p.title),description=node('p','spark-description',p.description),meta=node('p','spark-meta',p.difficulty+' · '+p.buildTime);
   if(p.id===featuredId){title.setAttribute('tabindex','-1');title.className='spark-featured';featuredHeading=title;}
   // Keep the toggle's accessible name stable; aria-pressed announces the saved state.
   const actions=node('div','spark-actions'),save=node('button','spark-save',saved.includes(p.id)?'♥ Saved':'♡ Save');save.type='button';save.setAttribute('aria-label','Save '+p.title);save.setAttribute('aria-pressed',String(saved.includes(p.id)));save.addEventListener('click',()=>{const restoreFocus=document.activeElement===save;saved=saved.includes(p.id)?saved.filter(id=>id!==p.id):[...saved,p.id];remember();render(restoreFocus?p.id:undefined);});
   if(p.id===focusedSaveId)saveFocus=save;
   actions.append(save);if(safeSource(p.sourceUrl)){const link=node('a','',p.sourceLabel+' ↗');link.href=p.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','Inspiration for '+p.title+': '+p.sourceLabel+' (opens a new tab)');actions.append(link);}
   card.append(top,title,description,meta,actions);el('explore-grid').append(card);
  });
  if(!found.length){
   if(acrossCategories.length){
    const empty=node('div','explore-empty');
    const explanation=node('p','','No sparks in this category. Choose a category with matches, or keep your filters and search across all categories.');
    const broaden=node('button','spark-save','Search all categories');
    broaden.type='button';
    broaden.addEventListener('click',()=>{category='all';page=0;render();el('explore-count').focus();});
    empty.append(explanation,broaden);
    el('explore-grid').append(empty);
   }else el('explore-grid').append(node('p','explore-empty','No sparks match yet. Try another search or clear the filters.'));
  }
  el('explore-count').textContent=found.length+' of '+items.length+' concepts'+(found.length?' · showing '+(page*PAGE_SIZE+1)+'–'+Math.min((page+1)*PAGE_SIZE,found.length):'');
  el('explore-page').textContent='Page '+(page+1)+' of '+pages;el('explore-prev').disabled=page===0;el('explore-next').disabled=page===pages-1;el('explore-surprise').disabled=!found.length;
  const remaining=pickSurprise.remaining(matched);
  const progress=el('explore-surprise-progress');progress.hidden=!found.length;
  progress.textContent=!found.length?'':remaining?
   remaining+' of '+found.length+' matching concepts still unseen in this shuffle.':
   'You saw every matching concept. The next surprise starts a new shuffle.';
  if(featuredHeading)featuredHeading.focus();
  else if(focusedSaveId)(saveFocus||el('explore-count')).focus();
 }
 el('explore-library-size').textContent=String(items.length)+' PROJECT CONCEPTS';
 ['all',...new Set(items.map(p=>p.category))].forEach(c=>{const b=node('button','',c==='all'?'All sparks':c);b.type='button';b.addEventListener('click',()=>{category=c;page=0;render();});categoryButtons.set(c,b);el('explore-categories').append(b);});
 el('explore-search').addEventListener('input',()=>{page=0;render();});['explore-level','explore-time','explore-sort','explore-saved'].forEach(id=>el(id).addEventListener('change',()=>{page=0;render();}));
 function changePage(offset){page+=offset;render();el('explore-count').focus();}
 el('explore-prev').addEventListener('click',()=>changePage(-1));el('explore-next').addEventListener('click',()=>changePage(1));
 el('explore-clear').addEventListener('click',()=>{category='all';page=0;el('explore-search').value='';el('explore-level').value='all';el('explore-time').value='all';el('explore-saved').checked=false;render();});
 el('explore-surprise').addEventListener('click',()=>{const found=matches(),pick=pickSurprise(found);if(!pick)return;const ordered=sortIdeas(found,el('explore-sort').value);page=Math.floor(ordered.indexOf(pick)/PAGE_SIZE);render(undefined,pick.id);});
 render();
})(typeof window!=='undefined'?window:globalThis);
