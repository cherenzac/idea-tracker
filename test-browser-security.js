'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
 if(e.name.startsWith('.')||e.name==='node_modules')return [];
 const p=path.join(dir,e.name);return e.isDirectory()?walk(p):p.endsWith('.html')?[p]:[];
});}
const root=path.join(__dirname,'index.html');
for(const p of walk(__dirname)){
 const html=fs.readFileSync(p,'utf8');
 const policy=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i);
 assert.ok(policy,p+' is missing its content policy');
 assert.ok(policy.index<html.search(/<\/head>/i));
 const directives=Object.fromEntries(policy[1].split(';').map(raw=>[raw.trim().split(/\s+/)[0],raw.trim().replace(/^\S+\s*/,'')]));
 assert.equal(directives['default-src'],"'none'");
 assert.equal(directives['script-src'],"'self'");
 assert.equal(directives['style-src'],"'self'");
 assert.equal(directives['img-src'],"'self' data:");
 assert.equal(directives['object-src'],"'none'");
 assert.equal(directives['base-uri'],"'none'");
 assert.equal(directives['form-action'],"'none'");
 assert.equal(directives['frame-src'],"'none'");
 assert.equal(directives['connect-src'],p===root?'https://hn.algolia.com':"'none'");
 for(const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  const src=script[1].match(/\bsrc="([^"]+)"/i);
  assert.ok(src&&script.index>policy.index,p+' contains inline JS or loads JS before policy');
  assert.equal(new URL(src[1],'https://local.invalid/').origin,'https://local.invalid',p+' loads external JS');
  assert.equal(script[2].trim(),'');
 }
 assert.doesNotMatch(html,/<iframe\b|<object\b|<embed\b/i);
 assert.match(html,/<meta name="referrer" content="no-referrer">/i);
}
assert.doesNotMatch(fs.readFileSync(path.join(__dirname,'channels.js'),'utf8'), /createElement\(['"]script|platform\.twitter\.com/);
console.log('PASS: deny-by-default page policies, local scripts only and restricted network destinations.');
