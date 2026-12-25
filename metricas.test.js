const assert=require('node:assert/strict');
const M=require('../assets/metricas');
const d={oportunidades:[
  {data:'2026-01-01',unidade:'Norte',vendedor_id:'V01',status:'Ganho',valor_faturado:1000,valor_previsto:1000},
  {data:'2026-01-02',unidade:'Norte',vendedor_id:'V01',status:'Perdido',valor_faturado:0,valor_previsto:500},
  {data:'2026-01-03',unidade:'Sul',vendedor_id:'V02',status:'Proposta',valor_faturado:0,valor_previsto:900}
],metas:[
  {mes:'2026-01',unidade:'Norte',vendedor_id:'V01',meta:2000},
  {mes:'2026-01',unidade:'Sul',vendedor_id:'V02',meta:1000}
]};
let r=M.calcular(d);
assert.equal(r.faturado,1000);assert.equal(r.meta,3000);assert.equal(r.conversao,50);assert.equal(r.ticket,1000);assert.equal(r.pipeline,900);
r=M.calcular(M.filtrar(d,{mes:'2026-01',unidade:'Norte',vendedor:'V01'}));
assert.equal(r.atingimento,50);assert.equal(r.pipeline,0);assert.equal(r.oportunidades,2);
assert.equal(M.calcular(M.filtrar(d,{vendedor:'inexistente'})).conversao,null);
assert.equal(M.agrupar(d,(r,o)=>o?r.data.slice(0,7):r.mes).length,1);
assert.equal(M.etapas(d).reduce((s,r)=>s+r.total,0),3);
console.log('Testes das métricas: OK');
