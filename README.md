# Radar Comercial | Inteligência Comercial e Dados

Projeto demonstrativo de **Luana Lopes** ([lopesds95](https://github.com/lopesds95)), desenvolvido para apresentar uma solução de análise de desempenho comercial, com dados sintéticos e um painel interativo.

**Objetivo:** centralizar faturamento, metas, conversão e pipeline de vendas para apoiar decisões comerciais.

## Demonstração

Abra `index.html` em um navegador moderno após baixar e extrair o projeto. Não é necessário servidor, instalação de dependências ou acesso a banco de dados. Para publicar como site estático, os arquivos devem estar na raiz do repositório.

## Funcionalidades

- Indicadores de faturamento, meta, conversão de fechados e ticket médio.
- Comparativo mensal de faturamento versus meta.
- Distribuição das negociações por status atual e valor do pipeline aberto.
- Desempenho por vendedor e unidade, com ordenação.
- Filtros interativos e seleção do vendedor pela tabela.
- Insights recalculados conforme os filtros.
- Exportação da base filtrada em CSV, com separador ponto e vírgula.
- Consultas SQL de exemplo para análise dos dados.

## Dados

A base contém **807 negociações sintéticas**, 6 vendedores fictícios, 2 unidades fictícias e 36 metas de janeiro a junho de 2026. Não são dados reais de nenhuma empresa. Valores em reais (BRL), arredondados a reais inteiros na interface. Os nomes são ilustrativos, sem intenção de identificar pessoas reais.

### Regras de negócio

| Indicador | Regra |
| --- | --- |
| Faturamento | Soma de `valor_faturado` das negociações com status Ganho |
| Meta | Soma de metas do período, vendedor e unidade selecionados |
| Atingimento | Faturamento ÷ meta × 100 |
| Conversão de fechados | Quantidade de ganhos ÷ (ganhos + perdidos) × 100 |
| Ticket médio | Faturamento ÷ número de negociações ganhas |
| Pipeline aberto | Soma de valores previstos nos status Novo, Qualificação e Proposta |

A data representa o mês de referência simulado da negociação. Etapas representam o **status atual**, não uma sequência histórica: não é um funil de conversão acumulado. O exemplo não simula receita contábil, pagamentos ou data efetiva de faturamento. Quando o denominador é zero, o indicador é apresentado como indisponível (—).

### Dicionário de dados

**data/oportunidades.csv**

| Coluna | Descrição |
| --- | --- |
| id | Identificador único da negociação |
| data | Data de referência (AAAA-MM-DD) |
| vendedor_id / vendedor | Identificador e nome fictício do vendedor |
| unidade | Unidade fictícia (Norte ou Sul) |
| segmento | Segmento comercial fictício |
| status | Novo, Qualificação, Proposta, Ganho ou Perdido |
| valor_previsto | Valor potencial da negociação (R$) |
| valor_faturado | Valor realizado no cenário simulado; zero se não ganha |

**data/metas.csv**

| Coluna | Descrição |
| --- | --- |
| mes | Mês de referência (AAAA-MM) |
| vendedor_id / vendedor | Identificador e nome fictício |
| unidade | Unidade fictícia |
| meta | Meta mensal de faturamento (R$) |

Cada linha de metas é única por vendedor_id e mes. A análise SQL agrega o realizado antes de cruzar as metas para evitar multiplicação dos valores.

## Tecnologias

HTML, CSS, JavaScript puro, CSV, Python (geração reprodutível da base), SQLite SQL e Node.js (testes opcionais). Nenhuma chave, credencial ou serviço externo é necessário.

## Estrutura

```text
radar-comercial/
├── index.html
├── assets/
│   ├── style.css
│   ├── dados.js
│   ├── metricas.js
│   └── app.js
├── data/
│   ├── oportunidades.csv
│   └── metas.csv
├── scripts/
│   └── gerar_dados.py
├── sql/
│   └── analise.sql
├── tests/
│   ├── metricas.test.js
│   └── integracao.test.js
├── README.md
└── .gitignore
```

## Executar as consultas SQL (opcional)

Em um computador que tenha SQLite, abra o terminal na pasta do projeto e execute:

```bash
sqlite3 radar.db
```

No console do SQLite:

```sql
.mode csv
.import data/oportunidades.csv oportunidades
.import data/metas.csv metas
.headers on
.mode column
.read sql/analise.sql
.quit
```

O arquivo local `radar.db` não precisa ser enviado ao GitHub.

## Regenerar dados e testar (opcional)

```bash
python scripts/gerar_dados.py
node tests/metricas.test.js
node tests/integracao.test.js
```

A geração utiliza uma semente fixa e substitui somente os arquivos demonstrativos de dados; o CSV e a versão JavaScript são atualizados juntos.

## Próximos passos

- Adicionar análise de cohort e histórico de estágios.
- Criar uma versão conectada a um banco de dados demonstrativo.
- Desenvolver exemplos de automação de atualização.

Estes itens são evolução planejada, não funcionalidades concluídas.

---

Projeto de portfólio. **Nenhuma informação corporativa confidencial ou dado de cliente real foi utilizado.**
