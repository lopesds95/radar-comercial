'use strict';
const data=window.DADOS, M=window.Metricas;
const $=id=>document.getElementById(id);
const money=v=>v==null?'—':new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(v);
const percent=v=>v==null?'—':new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1,minimumFractionDigits:1}).format(v)+'%';
const n=v=>new Intl.NumberFormat('pt-BR').format(v);
const meses=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const mesLabel=k=>meses[Number(k.slice(5))-1]+'/'+k.slice(2,4);
let filtered;
const unique=(a,k)=>[...new Set(a.map(v=>v[k]))].sort();
function addOptions(id,list,defaultText){
  const target=$(id),previous=target.value; target.replaceChildren(new Option(defaultText,''));
  list.forEach(([value,text])=>target.add(new Option(text,value)));
  if(list.some(([v])=>v===previous))target.value=previous;
}
function sellers(){
  const sel=$('unidade').value;
  const options=[...new Map(data.metas.filter(r=>!sel||r.unidade===sel).map(r=>[r.vendedor_id,r.vendedor])).entries()];
  addOptions('vendedor',options,'Todos os vendedores');
}
addOptions('mes',unique(data.metas,'mes').map(k=>[k,mesLabel(k)]),'Todo o semestre');
addOptions('unidade',unique(data.metas,'unidade').map(k=>[k,k]),'Todas as unidades');
sellers();
function setText(id,text){$(id).textContent=text}
function create(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function barGroup(container,value,max,cls){
  const track=create('div','bar-track'),bar=create('div','bar '+cls);
  bar.style.width=(max?value/max*100:0)+'%';track.append(bar);container.append(track);
}
function render(){
  const f={mes:$('mes').value,unidade:$('unidade').value,vendedor:$('vendedor').value};
  filtered=M.filtrar(data,f);const k=M.calcular(filtered);
  const names=[f.mes?mesLabel(f.mes):'Jan–jun/26',f.unidade||'Todas as unidades',f.vendedor?$('vendedor').selectedOptions[0].textContent:'Todos os vendedores'];
  setText('escopo',names.join(' · ')+' · '+n(k.oportunidades)+' negociações');
  setText('faturado',money(k.faturado));setText('ganhos',n(k.ganhos)+' negociações ganhas');
  setText('atingimento',percent(k.atingimento));$('progresso').style.width=Math.min(100,k.atingimento??0)+'%';setText('meta','Meta: '+money(k.meta));
  setText('conversao',percent(k.conversao));setText('fechados',n(k.ganhos+k.perdidos)+' negociações decididas');
  setText('ticket',money(k.ticket));setText('pipeline',money(k.pipeline));
  const monthly=M.agrupar(filtered,(r,op)=>op?r.data.slice(0,7):r.mes);
  const max=Math.max(1,...monthly.flatMap(r=>[r.faturado,r.meta]));
  $('mensal').replaceChildren();
  monthly.forEach(m=>{
    const group=create('div','month');group.append(create('div','month-label',mesLabel(m.key)));
    const bars=create('div','month-bars');
    [['faturado','actual'],['meta','goal']].forEach(([key,cls])=>{
      const row=create('div','bar-row');barGroup(row,m[key],max,cls);row.append(create('span','bar-value',money(m[key])));bars.append(row);
    });group.append(bars);$('mensal').append(group);
  });
  if(!monthly.length)$('mensal').append(create('p','empty','Sem dados para este filtro.'));
  $('etapas').replaceChildren();const etapas=M.etapas(filtered),maxStage=Math.max(1,...etapas.map(r=>r.total));
  etapas.forEach(s=>{const row=create('div','stage');row.dataset.status=s.status;row.append(create('span','stage-name',s.status),create('span','stage-value',n(s.total)));barGroup(row,s.total,maxStage,'');$('etapas').append(row)});
  const ranking=M.agrupar(filtered,r=>r.vendedor_id).map(r=>{const owner=data.metas.find(m=>m.vendedor_id===r.key);return {...r,vendedor:owner.vendedor,unidade:owner.unidade}});
  let order=$('ordem').value;ranking.sort((a,b)=>(b[order]??-1)-(a[order]??-1));
  $('ranking').replaceChildren();
  ranking.forEach(r=>{
    const tr=create('tr','clickable');tr.tabIndex=0;tr.setAttribute('title','Filtrar por '+r.vendedor);tr.setAttribute('aria-label','Filtrar por '+r.vendedor);
    [r.vendedor,r.unidade,money(r.faturado),money(r.meta)].forEach(v=>tr.append(create('td','',v)));
    tr.append(create('td','attain'+((r.atingimento??0)<100?' low':''),percent(r.atingimento)),create('td','',percent(r.conversao)));
    const select=()=>{ $('unidade').value=r.unidade;sellers();$('vendedor').value=r.key;render(); };
    tr.addEventListener('click',select);tr.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}});
    $('ranking').append(tr);
  });
  if(!ranking.length){const row=create('tr');const cell=create('td','empty','Sem vendedores neste filtro.');cell.colSpan=6;row.append(cell);$('ranking').append(row)}
  $('insights').replaceChildren();
  const gap=k.faturado-k.meta;
  const best=[...ranking].sort((a,b)=>b.faturado-a.faturado)[0];
  function insight(title,body){const item=create('li');item.append(create('strong','',title+' '),document.createTextNode(body));$('insights').append(item)}
  if(k.meta>0)insight(gap>=0?'Meta atingida.':'Atenção à meta.',gap>=0?money(gap)+' acima da meta acumulada.':money(-gap)+' faltam para atingir a meta selecionada.');
  if(best)insight('Maior faturamento:',best.vendedor+' com '+money(best.faturado)+'.');
  if(k.conversao!==null)insight('Conversão:',percent(k.conversao)+' das negociações decididas foram ganhas; '+n(k.perdidos)+' foram perdidas.');
  if(!k.oportunidades)insight('Sem oportunidades.','Amplie os filtros para buscar registros.');
}
['mes','vendedor','ordem'].forEach(id=>$(id).addEventListener('change',render));$('unidade').addEventListener('change',()=>{sellers();render()});
$('limpar').addEventListener('click',()=>{$('mes').value='';$('unidade').value='';sellers();$('vendedor').value='';$('ordem').value='faturado';render()});
$('exportar').addEventListener('click',()=>{
  const columns=['id','data','vendedor_id','vendedor','unidade','segmento','status','valor_previsto','valor_faturado'];
  const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const contents='\uFEFF'+[columns.join(';'),...filtered.oportunidades.map(r=>columns.map(c=>quote(r[c])).join(';'))].join('\r\n');
  const url=URL.createObjectURL(new Blob([contents],{type:'text/csv;charset=utf-8'}));
  const a=create('a');a.href=url;a.download='radar_comercial_filtrado.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
render();
