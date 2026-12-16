'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const data=require('./explore-data'),api=require('./explore');
assert.equal(data.length,75);assert.equal(new Set(data.map(p=>p.id)).size,75);assert.equal(new Set(data.map(p=>p.title)).size,75);
for(const p of data){assert.equal(p.status,'Idea');assert(api.safeSource(p.sourceUrl));assert(['Beginner','Intermediate','Advanced'].includes(p.difficulty));for(const k of ['title','description','category','buildTime','sourceLabel'])assert(p[k]);}
assert.equal(api.filterIdeas(data,'','all','all',[],false).length,75);
assert.equal(api.filterIdeas(data,'no-matching-project-here','all','all',[],false).length,0);
assert.equal(api.filterIdeas(data,'','AI & Agents','all',[],false).length,35);
assert.equal(api.filterIdeas(data,'','all','all',[data[0].id],true)[0],data[0]);
assert.deepEqual(api.cleanSaved([data[0].id,data[0].id,'not-real'],data),[data[0].id]);
assert.equal(api.safeSource('javascript:alert(1)'),false);assert.equal(api.safeSource('https://user:pass@example.com'),false);
class Element{constructor(owner){this.owner=owner;this.children=[];this.listeners={};this.attrs={};this.value='';this.checked=false;this.disabled=false;this.dataset={};this.textContent='';}append(...children){this.children.push(...children);}replaceChildren(...children){this.children=children;}setAttribute(k,v){this.attrs[k]=v;}addEventListener(k,f){this.listeners[k]=f;}querySelectorAll(){return this.children;}fire(k){if(!this.disabled)this.listeners[k]?.();}focus(){this.owner.activeElement=this;}}
function run(broken=false,random=Math.random){const els={};const doc={activeElement:null};const get=id=>els[id]??=new Element(doc);get('explore-level').value='all';get('explore-time').value='all';get('explore-sort').value='catalog';const values={};const context={window:{IdeaVisionExplore:data},document:Object.assign(doc,{getElementById:get,createElement:()=>new Element(doc)}),URL,Math:{random,max:Math.max,ceil:Math.ceil,min:Math.min,floor:Math.floor},localStorage:{getItem:()=>null,setItem:(k,v)=>{if(broken)throw Error('blocked');values[k]=v;}}};vm.runInNewContext(fs.readFileSync('./explore.js','utf8'),context);return{els,get,values,doc};}
const {get,values}=run();assert.equal(get('explore-grid').children.length,12);assert(get('explore-count').textContent.startsWith('75 of 75'));
get('explore-next').fire('click');assert.equal(get('explore-page').textContent,'Page 2 of 7');
get('explore-grid').children[0].children[4].children[0].fire('click');assert.equal(JSON.parse(values['ideavision.saved-sparks.v1']).length,1);
get('explore-saved').checked=true;get('explore-saved').fire('change');assert.equal(get('explore-grid').children.length,1);get('explore-grid').children[0].children[4].children[0].fire('click');assert.equal(get('explore-surprise').disabled,true);
get('explore-clear').fire('click');assert.equal(get('explore-grid').children.length,12);get('explore-surprise').fire('click');assert.equal(get('explore-search').value,'');assert.match(get('explore-count').textContent,/^75 of 75/);get('explore-clear').fire('click');
get('explore-categories').children[1].fire('click');assert.equal(get('explore-grid').children.length,12);get('explore-next').fire('click');assert.equal(get('explore-grid').children.length,12);
const b=run(true);b.get('explore-grid').children[0].children[4].children[0].fire('click');assert(b.get('explore-message').textContent.includes('could not be saved'));
const k=run();
const saveAt=(i=0)=>k.get('explore-grid').children[i].children[4].children[0];
assert.equal(k.doc.activeElement,null,'initial render does not focus results');
const search=k.get('explore-search');search.focus();search.value='Mirror Maze';search.fire('input');
assert.equal(k.doc.activeElement,search,'typing does not steal focus');assert.equal(k.get('explore-grid').children.length,1);
const save=saveAt();save.focus();save.fire('click');
assert.notEqual(saveAt(),save,'rerender rebuilds the card');
assert.equal(k.doc.activeElement,saveAt(),'focus returns to the same idea');
assert.equal(saveAt().attrs['aria-pressed'],'true');
assert.equal(saveAt().attrs['aria-label'],save.attrs['aria-label'],'favorite toggle keeps its accessible name when pressed');
k.get('explore-saved').checked=true;k.get('explore-saved').fire('change');
saveAt().focus();saveAt().fire('click');
assert.equal(k.doc.activeElement,k.get('explore-count'),'removing the only visible favorite keeps focus in results');
assert.equal(k.get('explore-count').textContent,'0 of 75 concepts');
k.get('explore-clear').fire('click');
for(let i=0;i<6;i++)k.get('explore-next').fire('click');
assert.equal(k.get('explore-page').textContent,'Page 7 of 7');
assert.equal(k.get('explore-next').disabled,true);
assert.equal(k.doc.activeElement,k.get('explore-count'),'the last page does not strand focus on a disabled button');
k.get('explore-prev').fire('click');
k.get('explore-prev').fire('click');
assert.equal(k.get('explore-grid').children[8].children[1].textContent,'Mirror Maze Caption Lab');
assert.equal(k.get('explore-grid').children[9].children[1].textContent,'Clockless Clue Sorter');
assert.equal(k.get('explore-page').textContent,'Page 5 of 7');
assert.equal(k.doc.activeElement,k.get('explore-count'));
assert.match(fs.readFileSync('./index.html','utf8'),/id="explore-count" tabindex="-1"/);
const surprise=run(false,()=>0.9999);
const sg=surprise.get;
sg('explore-search').value='fictional';
sg('explore-search').fire('input');
sg('explore-level').value='Intermediate';
sg('explore-level').fire('change');
sg('explore-categories').children[1].fire('click');
const filtered=api.filterIdeas(data,'fictional','AI & Agents','Intermediate',[],false);
assert(filtered.length>=2);
sg('explore-surprise').fire('click');
const first=surprise.doc.activeElement;
assert.equal(first.textContent,filtered.at(-1).title);
assert.equal(first.attrs.tabindex,'-1');
assert.equal(sg('explore-search').value,'fictional');
assert.equal(sg('explore-level').value,'Intermediate');
assert.equal(sg('explore-categories').children[1].attrs['aria-pressed'],'true');
assert.deepEqual(surprise.values,{});
assert.match(sg('explore-surprise-progress').textContent,new RegExp('^'+(filtered.length-1)+' of '+filtered.length));
sg('explore-surprise').fire('click');
assert.equal(surprise.doc.activeElement.textContent,filtered.at(-2).title,'avoid immediate repeat');
sg('explore-clear').fire('click');
sg('explore-surprise').fire('click');
assert.equal(sg('explore-page').textContent,'Page 7 of 7');
assert.equal(surprise.doc.activeElement.textContent,data.at(-1).title);
assert.match(sg('explore-count').textContent,/^75 of 75/);


const draws=data.slice(0,5);
for(const rng of [()=>0,()=>0.9999]){
 const pick=api.createSurprisePicker(rng);
 assert.equal(pick.remaining(draws),5);
 const firstRound=draws.map(()=>pick(draws).id);
 assert.equal(pick.remaining(draws),0);
 assert.equal(new Set(firstRound).size,draws.length);
 const next=pick(draws).id;
 assert.notEqual(next,firstRound.at(-1),'no repeat at cycle boundary');
 assert.equal(pick.remaining(draws),4);
 assert.equal(new Set([next,...draws.slice(1).map(()=>pick(draws).id)]).size,draws.length);
 assert.equal(pick([]),null);
 assert.equal(pick([draws[0]]),draws[0]);
 assert.equal(pick([draws[0]]),draws[0],'singleton remains available');
 const changed=[draws[2],draws[3]];
 assert.deepEqual(new Set([pick(changed).id,pick(changed).id]),new Set(changed.map(p=>p.id)));
}

const progress=run(false,()=>0);
const pg=progress.get;
assert.match(pg('explore-surprise-progress').textContent,/^75 of 75/);
pg('explore-search').value='One Stamp Only';pg('explore-search').fire('input');
assert.match(pg('explore-surprise-progress').textContent,/^1 of 1/);
pg('explore-surprise').fire('click');
assert.match(pg('explore-surprise-progress').textContent,/You saw every matching concept/);
assert.equal(progress.doc.activeElement.textContent,'One Stamp Only');
pg('explore-search').value='no matching project here';pg('explore-search').fire('input');
assert.equal(pg('explore-surprise-progress').textContent,'');
assert.equal(pg('explore-surprise-progress').hidden,true);
pg('explore-clear').fire('click');
assert.match(pg('explore-surprise-progress').textContent,/^75 of 75/);
assert.deepEqual(progress.values,{});
assert.match(fs.readFileSync('./index.html','utf8'),/id="explore-surprise"[^>]*aria-describedby="explore-surprise-progress"/);

const time=run(false,()=>0.9999), tt=time.get;
const evening=data.filter(p=>p.buildTime==='An evening');
assert(evening.length>0 && evening.length<data.length);
assert.deepEqual(api.filterIdeas(data,'','all','all',[],false,'An evening'),evening);
assert.equal(api.filterIdeas(data,'No Peeking','AI & Agents','Intermediate',[],false,'An evening').length,0);
assert.equal(api.filterIdeas(data,'No Peeking','AI & Agents','Intermediate',[],false,'A weekend')[0].id,'explore-62');
assert.equal(tt('explore-library-size').textContent,data.length+' PROJECT CONCEPTS');
tt('explore-next').fire('click');
tt('explore-time').value='An evening';tt('explore-time').fire('change');
assert.match(tt('explore-page').textContent,/^Page 1 of /);
assert.match(tt('explore-count').textContent,new RegExp('^'+evening.length+' of '+data.length));
tt('explore-surprise').fire('click');
assert.equal(time.doc.activeElement.textContent,evening.at(-1).title);
tt('explore-saved').checked=true;tt('explore-saved').fire('change');
assert.equal(tt('explore-surprise').disabled,true);
tt('explore-clear').fire('click');
assert.equal(tt('explore-time').value,'all');
assert.match(tt('explore-count').textContent,/^75 of 75/);
assert.deepEqual(time.values,{});
assert.match(fs.readFileSync('./index.html','utf8'),/<label>Build time<select id="explore-time">/);
const sorted=run(false,()=>0.9999), ss=sorted.get;
const original=data.map(p=>p.id);
const byTime=api.sortIdeas(data,'build-time');
assert.deepEqual(byTime.filter(p=>p.buildTime==='An evening'),evening);
assert.deepEqual(data.map(p=>p.id),original);
assert.deepEqual(api.sortIdeas([{title:'Puzzle 10'},{title:'Puzzle 2'}],'title').map(p=>p.title),['Puzzle 2','Puzzle 10']);
assert.deepEqual(api.sortIdeas([{buildTime:'unknown'},{buildTime:'1–2 weeks'}],'build-time').map(p=>p.buildTime),['1–2 weeks','unknown']);
ss('explore-next').fire('click');
ss('explore-sort').value='build-time';ss('explore-sort').fire('change');
assert.equal(ss('explore-page').textContent,'Page 1 of 7');
assert.equal(ss('explore-grid').children[0].children[1].textContent,byTime[0].title);
ss('explore-surprise').fire('click');
assert.equal(sorted.doc.activeElement.textContent,data.at(-1).title);
const remaining=ss('explore-surprise-progress').textContent;
ss('explore-sort').value='title';ss('explore-sort').fire('change');
assert.equal(ss('explore-surprise-progress').textContent,remaining,'view sorting preserves the active shuffle');
ss('explore-surprise').fire('click');
assert.equal(sorted.doc.activeElement.textContent,data.at(-2).title);
ss('explore-search').value='Confidence Jar';ss('explore-search').fire('input');
assert.equal(ss('explore-grid').children[0].children[1].textContent,'Confidence Jar');
ss('explore-clear').fire('click');
assert.equal(ss('explore-sort').value,'title','clear filters leaves view sort alone');
assert.deepEqual(sorted.values,{},'sorting and surprises never write local data');
assert.match(fs.readFileSync('./index.html','utf8'),/<label>Sort ideas<select id="explore-sort">/);
const facets=run(), fx=facets.get;
const facetButtons=fx('explore-categories').children;
const [allButton,aiButton]=facetButtons;
const otherButton=facetButtons.find(b=>!b.textContent.startsWith('All sparks')&&!b.textContent.startsWith('AI & Agents'));
assert.equal(allButton.textContent,'All sparks (75)');
assert.equal(aiButton.textContent,'AI & Agents (35)');
fx('explore-search').value='Two Judges, One Deck'; fx('explore-search').fire('input');
assert.equal(allButton.textContent,'All sparks (1)');
assert.equal(aiButton.textContent,'AI & Agents (1)');
assert.match(otherButton.textContent,/\(0\)$/);
otherButton.focus(); otherButton.fire('click');
assert.equal(otherButton.attrs['aria-pressed'],'true');
assert.equal(facets.doc.activeElement,otherButton,'zero-count buttons remain navigable');
assert.equal(fx('explore-count').textContent,'0 of 75 concepts');
assert.match(fx('explore-grid').children[0].children[0].textContent,/Choose a category with matches/);
const recovery=fx('explore-grid').children[0].children[1];
assert.equal(recovery.textContent,'Search all categories');
fx('explore-time').value='A weekend';
fx('explore-level').value='Intermediate';
fx('explore-sort').value='title';
recovery.fire('click');
assert.equal(facets.doc.activeElement,fx('explore-count'));
assert.equal(allButton.attrs['aria-pressed'],'true');
assert.equal(fx('explore-time').value,'A weekend');
assert.equal(fx('explore-level').value,'Intermediate');
assert.equal(fx('explore-sort').value,'title');
assert.deepEqual(facets.values,{},'broadening the category does not write storage');
aiButton.fire('click');
assert.equal(fx('explore-grid').children[0].children[1].textContent,'Two Judges, One Deck');
assert.equal(fx('explore-search').value,'Two Judges, One Deck');
fx('explore-time').value='An evening'; fx('explore-time').fire('change');
assert.equal(allButton.textContent,'All sparks (0)');
assert.match(fx('explore-grid').children[0].textContent,/clear the filters/);
fx('explore-time').value='A weekend'; fx('explore-time').fire('change');
fx('explore-level').value='Intermediate'; fx('explore-level').fire('change');
assert.equal(allButton.textContent,'All sparks (1)');
assert.deepEqual(facets.values,{},'changing categories and build filters writes nothing');
let facetSave=fx('explore-grid').children[0].children[4].children[0];
facetSave.fire('click');
fx('explore-saved').checked=true; fx('explore-saved').fire('change');
assert.equal(aiButton.textContent,'AI & Agents (1)');
facetSave=fx('explore-grid').children[0].children[4].children[0]; facetSave.fire('click');
assert.equal(aiButton.textContent,'AI & Agents (0)');
assert.equal(allButton.textContent,'All sparks (0)');
fx('explore-clear').fire('click');
assert.equal(allButton.textContent,'All sparks (75)');
assert.equal(allButton.attrs['aria-pressed'],'true');
assert.equal(fx('explore-categories').children[1],aiButton,'category controls retain DOM identity');
assert.match(fs.readFileSync('./index.html','utf8'),/aria-describedby="explore-category-help"/);
const phraseDeck=[
 {id:'together',title:'Quiet   Failure Clock',description:'A library experiment',category:'AI & Agents',difficulty:'Intermediate'},
 {id:'apart',title:'Quiet Clock',description:'Failure in a library experiment',category:'AI & Agents',difficulty:'Intermediate'},
 {id:'reversed',title:'Failure Quiet Clock',description:'Library',category:'AI & Agents',difficulty:'Beginner'},
];
const phraseMatches=query=>api.filterIdeas(phraseDeck,query,'all','all',[],false).map(p=>p.id);
assert.deepEqual(phraseMatches('quiet failure'),['together','apart','reversed']);
assert.deepEqual(phraseMatches('"QUIET   FAILURE" intermediate'),['together']);
assert.deepEqual(phraseMatches('"quiet failure" "library experiment"'),['together']);
assert.deepEqual(phraseMatches('"quiet failure'),['together','apart','reversed']);
assert.deepEqual(phraseMatches('""'),['together','apart','reversed']);
assert.deepEqual(phraseMatches('"quiet clock failure"'),[]);
const phraseUi=run(), pu=phraseUi.get;
pu('explore-search').value='"quiet failure" intermediate';
pu('explore-search').fire('input');
assert.equal(pu('explore-count').textContent,'1 of 75 concepts · showing 1–1');
assert.equal(pu('explore-grid').children[0].children[1].textContent,'Quiet Failure Clock');
assert.equal(pu('explore-categories').children[1].textContent,'AI & Agents (1)');
assert.deepEqual(phraseUi.values,{},'phrase search does not write storage');
assert.match(fs.readFileSync('./index.html','utf8'),/id="explore-search"[^>]*aria-describedby="explore-search-help"/);
console.log('PASS: 75 sourced concepts, combined filters, build-time constraint, surprise, paging, favorites, facet counts, focus and storage failures.');

const newestUi=run(), nu=newestUi.get;
const originalIds=data.map(p=>p.id);
assert.deepEqual(api.sortIdeas(data,'newest').map(p=>p.id),originalIds.slice().reverse());
assert.deepEqual(data.map(p=>p.id),originalIds,'newest sort must not mutate the catalog');
nu('explore-next').fire('click');
nu('explore-sort').value='newest';
nu('explore-sort').fire('change');
assert.equal(nu('explore-page').textContent,'Page 1 of 7');
assert.equal(nu('explore-grid').children[0].children[1].textContent,'The Rounding Trap');
nu('explore-search').value='"score reversal"';nu('explore-search').fire('input');
assert.equal(nu('explore-count').textContent,'1 of 75 concepts · showing 1–1');
assert.deepEqual(newestUi.values,{},'view sorting does not write storage');
assert(9/10>72/90 && 32/80>3/10 && (9+32)/(10+80)<(72+3)/(90+10));
assert.match(fs.readFileSync('./index.html','utf8'),/<option value="newest">Newest added first<\/option>/);
console.log('PASS: newest sort, filtering, non-mutation and synthetic score reversal.');

const hintIdea=api.filterIdeas(data,'"one more clue"','AI & Agents','Beginner',[],false,'An evening');
assert.deepEqual(hintIdea.map(p=>[p.id,p.status]),[['explore-69','Idea']]);
assert.match(hintIdea[0].description,/correct answer into a miss/);

// The nightly entry stays a catalog idea, with no extra local state or runtime.
const reviewIdea=api.filterIdeas(data,'"second look budget"','AI & Agents','Beginner',[],false,'An evening');
assert.deepEqual(reviewIdea.map(p=>[p.id,p.status]),[['explore-70','Idea']]);
assert.match(reviewIdea[0].description,/wrong answers among those cards, and reviews used/);
assert.match(fs.readFileSync('./index.html','utf8'),/explore-data[.]js[?]v=20261215-rounding-trap/);

const latencyIdea=api.filterIdeas(data,'"the slowest story"','AI & Agents','Beginner',[],false,'An evening');
assert.deepEqual(latencyIdea.map(p=>[p.id,p.status]),[['explore-71','Idea']]);
const [steady,bursty]=[Array(10).fill(3),[...Array(8).fill(1),11,11]];
const mean=values=>values.reduce((sum,value)=>sum+value,0)/values.length;
assert.deepEqual([mean(steady),mean(bursty)],[3,3]);
assert.deepEqual([steady,bursty].map(values=>values.filter(value=>value>5).length),[0,2]);
assert.deepEqual([steady,bursty].map(values=>[...values].sort((a,b)=>a-b)[8]),[3,11]);

const quietRoom=api.filterIdeas(data,'"the quiet room test"','AI & Agents','Beginner',[],false,'An evening');
assert.deepEqual(quietRoom.map(p=>[p.id,p.status]),[['explore-72','Idea']]);
assert.match(quietRoom[0].description,/missed details and extra lookups/);

// Count correct and wrong reuses separately: even a bad key can hit often.
const borrowed=api.filterIdeas(data,'"the borrowed answer"','AI & Agents','Beginner',[],false,'An evening');
assert.deepEqual(borrowed.map(p=>[p.id,p.status]),[['explore-73','Idea']]);
const craftRequests=[1,2,1].map(sheets=>({craft:'paper boat',sheets}));
function replayCraft(keyFor){
  const cache=new Map(), result={correctReuses:0,wrongReuses:0};
  for(const request of craftRequests){
    const key=keyFor(request);
    if(cache.has(key)){
      result[cache.get(key)===request.sheets?'correctReuses':'wrongReuses']++;
    }else cache.set(key,request.sheets);
  }
  return result;
}
assert.deepEqual(replayCraft(r=>r.craft),{correctReuses:1,wrongReuses:1});
assert.deepEqual(replayCraft(r=>JSON.stringify([r.craft,r.sheets])),{correctReuses:1,wrongReuses:0});

const shadow=api.filterIdeas(data,'"the shadow scorecard"','AI & Agents','Beginner',[],false,'An evening');
assert.deepEqual(shadow.map(p=>[p.id,p.status]),[['explore-74','Idea']]);
assert.match(shadow[0].description,/fixes, new mistakes, and missing replies separately/);

// Compare integer tenths of a percent so floating-point noise cannot move the cutoff.
const rounding=api.filterIdeas(data,'"the rounding trap"','AI & Agents','Beginner',[],false,'An evening');
assert.deepEqual(rounding.map(p=>[p.id,p.status]),[['explore-75','Idea']]);
const tenths=[794,796,800,804];
assert.deepEqual(tenths.map(n=>n>=800),[false,false,true,true]);
assert.deepEqual(tenths.map(n=>Math.round(n/10)>=80),[false,true,true,true]);
