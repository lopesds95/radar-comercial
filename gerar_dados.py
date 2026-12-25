"""Gera uma base totalmente fictícia e reprodutível em CSV e JavaScript."""
import csv, json, random
from pathlib import Path
from datetime import date
ROOT = Path(__file__).resolve().parents[1]
random.seed(2027)
vendedores = [
    ("V01", "Ana Martins", "Norte"),
    ("V02", "Bruno Rocha", "Norte"),
    ("V03", "Camila Reis", "Norte"),
    ("V04", "Diego Lima", "Sul"),
    ("V05", "Elisa Costa", "Sul"),
    ("V06", "Felipe Nunes", "Sul"),
]
segmentos = ["Serviços", "Varejo", "Distribuição", "Tecnologia"]
status = ["Novo", "Qualificação", "Proposta", "Ganho", "Perdido"]
pesos = [
    [15, 18, 22, 25, 20], [12, 17, 21, 32, 18],
    [10, 18, 20, 34, 18], [13, 17, 22, 29, 19],
    [10, 14, 20, 39, 17], [9, 15, 22, 37, 17],
]
rows, metas = [], []
for mes in range(1, 7):
    for i, (vid, nome, unidade) in enumerate(vendedores):
        metas.append({"mes": f"2026-{mes:02d}", "vendedor_id": vid,
                      "vendedor": nome, "unidade": unidade,
                      "meta": 22000 + i*1000 + (mes-1)*850})
        for _ in range(20 + random.randint(0, 5)):
            st = random.choices(status, pesos[mes-1])[0]
            valor = random.randrange(1300, 7100, 100)
            rows.append({"id": f"NEG-{len(rows)+1:04d}",
                         "data": date(2026, mes, random.randint(1, 28)).isoformat(),
                         "vendedor_id": vid, "vendedor": nome, "unidade": unidade,
                         "segmento": random.choice(segmentos),
                         "status": st, "valor_previsto": valor,
                         "valor_faturado": valor if st == "Ganho" else 0})
rows.sort(key=lambda r: (r["data"], r["id"]))
for nome, data in [("oportunidades", rows), ("metas", metas)]:
    with (ROOT/"data"/f"{nome}.csv").open("w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(data[0]))
        w.writeheader(); w.writerows(data)
(ROOT/"assets"/"dados.js").write_text(
    "// Gerado por scripts/gerar_dados.py. Todos os dados são fictícios.\n"
    + "window.DADOS = " + json.dumps({"oportunidades": rows, "metas": metas},
                                        ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8")
print(f"{len(rows)} oportunidades fictícias e {len(metas)} metas geradas.")
