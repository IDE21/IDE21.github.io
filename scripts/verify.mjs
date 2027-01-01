import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
const read=path=>readFileSync('dist/'+path,'utf8');
for(const file of ['app.js','styles.css','logo-e.png','enad.vcf','library.css','library.js','sw.js'])assert(statSync('dist/'+file).size>0,file);
for(const prefix of ['','en/']){
 const home=read(prefix+'index.html');
 for(const id of ['lab','projects','experience','contact','articles'])assert(home.includes('id="'+id+'"'),prefix+id);
 for(const image of home.matchAll(/src="(\/projects\/preview-[^"]+)"/g))assert(statSync('dist'+image[1]).size>0,image[1]);
 for(const path of ['reading','resume',...readdirSync('dist/'+prefix+'p').map(repo=>'p/'+repo)]){
  const page=read(prefix+path+'/index.html');
  assert(page.includes('<h1')&&!page.includes('>undefined<'),path);
  if(path==='resume')assert(page.includes('<details open>'));
  if(path==='reading')assert(page.includes('<article'));
  if(path.startsWith('p/'))assert(page.includes('data-step="2"'),path)
 }
 assert(!home.includes('doi.org/undefined'));
}
assert.deepEqual(readdirSync('dist/p').sort(),readdirSync('dist/en/p').sort());
console.log('Verified bilingual portfolio, article library, CV, project pages and assets');
