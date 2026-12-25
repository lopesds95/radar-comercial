-- SQLite: importar as tabelas conforme README. Todos os registros são fictícios.
-- 1. Receita e conversão mensal (conversão entre negociações decididas).
SELECT substr(data,1,7) AS mes,
       COUNT(*) AS oportunidades,
       SUM(CASE WHEN status='Ganho' THEN 1 ELSE 0 END) AS ganhos,
       SUM(CASE WHEN status='Perdido' THEN 1 ELSE 0 END) AS perdidos,
       SUM(CASE WHEN status='Ganho' THEN CAST(valor_faturado AS REAL) ELSE 0 END) AS faturamento,
       ROUND(100.0*SUM(CASE WHEN status='Ganho' THEN 1 ELSE 0 END) /
            NULLIF(SUM(CASE WHEN status IN ('Ganho','Perdido') THEN 1 ELSE 0 END),0), 1) AS conversao_pct
FROM oportunidades GROUP BY mes ORDER BY mes;

-- 2. Meta e realizado por vendedor, sem multiplicar a meta pelas oportunidades.
WITH realizado AS (
  SELECT vendedor_id, substr(data,1,7) AS mes,
         SUM(CASE WHEN status='Ganho' THEN CAST(valor_faturado AS REAL) ELSE 0 END) AS faturado
  FROM oportunidades GROUP BY vendedor_id, mes
)
SELECT m.unidade, m.vendedor, SUM(CAST(m.meta AS REAL)) AS meta_total,
       SUM(COALESCE(r.faturado,0)) AS realizado,
       ROUND(100.0*SUM(COALESCE(r.faturado,0))/NULLIF(SUM(CAST(m.meta AS REAL)),0),1) AS atingimento_pct
FROM metas m
LEFT JOIN realizado r ON r.vendedor_id=m.vendedor_id AND r.mes=m.mes
GROUP BY m.vendedor_id, m.unidade, m.vendedor ORDER BY realizado DESC;

-- 3. Pipeline em aberto por unidade e estágio.
SELECT unidade, status, COUNT(*) AS quantidade, SUM(CAST(valor_previsto AS REAL)) AS valor_previsto
FROM oportunidades
WHERE status IN ('Novo','Qualificação','Proposta')
GROUP BY unidade, status ORDER BY unidade, status;
