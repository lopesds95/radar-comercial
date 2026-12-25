// Smoke test do aplicativo com DOM simulado. Não substitui teste visual em navegador.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
class El {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.style={};this.dataset={};this.value='';this.textContent='';this.className='';this.events={};this.options=[];this.download='';}
  append(...els){this.children.push(...els)}
  replaceChildren(...els){this.children=[...els];if(this.tagName==='select'){this.options=[...els];this.value=els[0]?.value??'';}}
  add(el){this.options.push(el);this.children.push(el);}
  addEventListener(name,fn){this.events[name]=fn}
  setAttribute(){}
  get selectedOptions(){return this.options.filter(o=>o.value===this.value)}
  click(){this.events.click?.()}
}
const html=fs.readFileSync('index.html','utf8');
const els={};for(const match of html.matchAll(/id="([^"]+)"/g))els[match[1]]=new El(['mes','unidade','vendedor','ordem'].includes(match[1])?'select':'div');
els.ordem.value='faturado';
class Option extends El{constructor(text,value){super('option');this.textContent=text;this.value=value}}
const scope={window:{},document:{getElementById:k=>els[k],createElement:t=>new El(t),createTextNode:t=>{const x=new El('text');x.textContent=t;return x}},Option,Intl,Blob,URL,setTimeout,console};
vm.createContext(scope);
for(const file of ['dados.js','metricas.js','app.js'])vm.runInContext(fs.readFileSync('assets/'+file,'utf8'),scope,{filename:file});
assert.equal(els.ranking.children.length,6);
assert.equal(els.mensal.children.length,6);
assert.match(els.faturado.textContent,/1\.094\.800/);
assert.match(els.meta.textContent,/958\.500/);
const row=els.ranking.children[0];
const owner=row.children[0].textContent;
const target=scope.window.DADOS.metas.filter(r=>r.vendedor===owner).reduce((t,r)=>t+r.meta,0);
assert.equal(row.children[3].textContent,new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(target));
els.unidade.value='Norte';els.unidade.events.change();assert.equal(els.ranking.children.length,3);
els.mes.value='2026-01';els.mes.events.change();assert.equal(els.mensal.children.length,1);
els.ranking.children[0].click();assert.equal(els.ranking.children.length,1);
els.limpar.click();assert.equal(els.ranking.children.length,6);
console.log('Integração com DOM simulado: OK');
