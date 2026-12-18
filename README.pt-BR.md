# ARA 2061 — Planejador de Futuros da Água

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="72" alt="logo"> **Loops do ciclo da água além da escassez.**

## O que faz

Compare futuros de oferta de água como um loop colorido do ciclo — superficial, subterrânea, reuso, dessalinização e captação de chuva. Para cada cenário calcula oferta efetiva após perdas, cobertura da demanda, déficit restante (MLD), parcela de fontes alternativas, diversidade de fontes (entropia de Shannon sobre as cinco fontes), nota de resiliência 0–100, nível (seguro/atenção/estressado/crítico) e movimentos concretos do planejador. Ranking, demo determinística, gráfico gerado pelo próprio código, CLI e API local — tudo offline, só biblioteca padrão do Node, TypeScript com type stripping nativo.

![print](assets/print.png)

![chart](assets/grafico.svg)

## Demo determinística

Fictional fixed data, reference date 2026-12-18, fully offline:

```text
ARA 2061 — Water Futures Planner (demo, 2026-12-18)
- Coastal City 2040        resilience  85.4 watch     coverage 95% gap 19.6 MLD alt 54% diversity 93% -> demand_program
- Rainy Metropolis 2035    resilience  68.4 stressed  coverage 89% gap 76.5 MLD alt 28% diversity 70% -> expand_reuse, desal_backup, demand_program
- Arid Inland 2040         resilience  60.8 critical  coverage 65% gap 91.9 MLD alt 46% diversity 77% -> desal_backup, protect_aquifer, demand_program
- Legacy Network 2026      resilience  34.8 critical  coverage 63% gap 183.8 MLD alt 3% diversity 45% -> fix_leaks, expand_reuse, desal_backup, rain_harvest
4 scenarios · mean coverage 78.0% · best Coastal City 2040 · worst gap 183.8 MLD
```

## Como rodar

```sh
make demo        # deterministic demo
./bin/ara2061 plan exemplo/cenarios.json
make serve       # http://127.0.0.1:20610
make check       # tests + chart diff + demo + example
```

CLI accepts `--lang en|pt|es` and `--version`.

## API local

`GET /api/health` → `{"ok":true,"agente":"ara2061","porta":20610}` · `GET /api/demo` → JSON da demo · `POST /api/plan` com seu JSON → JSON da análise. A interface web é trilíngue (EN padrão, PT, ES) com seletor visível salvo em localStorage.

## Testes

`make check` roda toda a suíte de testes (incluindo cobertura trilíngue de UI/READMEs), regenera o gráfico e compara byte a byte, e executa a demo e o comando principal no exemplo incluído.

## Privacidade

Roda só em `127.0.0.1:20610`. Sem rede externa, sem CDN, sem telemetria, sem conta. Seus cenários nunca saem da sua máquina. Só biblioteca padrão, zero dependências.

## Limites honestos

Planejador local de cenários com médias anuais simplificadas. Não substitui companhias de água, reguladores nem o planejamento oficial de escassez; a oferta real depende de hidrologia, qualidade, energia, custo e ecossistemas, e a segurança da água potável segue normas oficiais.

## Licença

MIT © 2026 allyxzs. Veja [LICENSE](LICENSE).
