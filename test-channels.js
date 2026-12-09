'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
class Element{
 constructor(){this.handlers={};this.children=[];this.value='';}
 addEventListener(k,f){this.handlers[k]=f;}
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=items;}
}
const ids=['news-feed','news-message','news-form','news-handle'];
const els=Object.fromEntries(ids.map(id=>[id,new Element()]));
const created=[];
vm.runInNewContext(fs.readFileSync(__dirname+'/channels.js','utf8'),{
 document:{getElementById:id=>els[id],createElement:tag=>{created.push(tag);return new Element();}},
});
const submit=value=>{els['news-handle'].value=value;els['news-form'].handlers.submit({preventDefault(){}});};
assert.deepEqual(created,[]);
submit('@Public_Account');
assert.deepEqual(created,['a']);
const [link]=els['news-feed'].children;
assert.equal(link.href,'https://x.com/Public_Account');
assert.equal(link.target,'_blank');
assert.equal(link.rel,'noopener noreferrer');
submit('invalid handle');
assert.equal(els['news-feed'].children.length,0);
assert.match(els['news-message'].textContent,/Enter a public/);
assert.deepEqual(created,['a']);
console.log('PASS: profile links only, no widget script, stale link cleared for invalid input.');
