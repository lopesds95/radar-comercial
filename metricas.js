(function (root) {
  'use strict';
  const STATUS = ['Novo', 'Qualificação', 'Proposta', 'Ganho', 'Perdido'];
  const sum = (items, fn) => items.reduce((t, item) => t + fn(item), 0);
  const pct = (a,b) => b ? a/b*100 : null;
  function filtrar(dados, f={}) {
    const comum = r => (!f.unidade || r.unidade===f.unidade) &&
        (!f.vendedor || r.vendedor_id===f.vendedor);
    return {
      oportunidades: dados.oportunidades.filter(r => comum(r) && (!f.mes || r.data.slice(0,7)===f.mes)),
      metas: dados.metas.filter(r => comum(r) && (!f.mes || r.mes===f.mes))
    };
  }
  function calcular(dados) {
    const o=dados.oportunidades, m=dados.metas;
    const ganhos=o.filter(r=>r.status==='Ganho');
    const perdidos=o.filter(r=>r.status==='Perdido');
    const faturado=sum(ganhos,r=>r.valor_faturado), meta=sum(m,r=>r.meta);
    return {faturado,meta,atingimento:pct(faturado,meta), oportunidades:o.length,
      ganhos:ganhos.length, perdidos:perdidos.length,
      conversao:pct(ganhos.length,ganhos.length+perdidos.length),
      ticket:ganhos.length?faturado/ganhos.length:null,
      pipeline:sum(o.filter(r=>['Novo','Qualificação','Proposta'].includes(r.status)),r=>r.valor_previsto)};
  }
  function agrupar(dados,key) {
    const keys=[...new Set([...dados.oportunidades.map(r=>key(r,true)),...dados.metas.map(r=>key(r,false))])].sort();
    return keys.map(k=>({key:k,...calcular({
      oportunidades:dados.oportunidades.filter(r=>key(r,true)===k),
      metas:dados.metas.filter(r=>key(r,false)===k)
    })}));
  }
  function etapas(dados) {
    return STATUS.map(status=>({status,total:dados.oportunidades.filter(r=>r.status===status).length}));
  }
  const api={filtrar,calcular,agrupar,etapas};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else root.Metricas=api;
})(typeof window!=='undefined'?window:globalThis);
