# ARA 2061 — Planificador de Futuros del Agua

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="72" alt="logo"> **Bucles del ciclo del agua más allá de la escasez.**

## Qué hace

Compara futuros de oferta de agua como un bucle de colores del ciclo: superficial, subterránea, reúso, desalinización y captación de lluvia. Para cada escenario calcula oferta efectiva tras pérdidas, cobertura de la demanda, déficit restante (MLD), parte de fuentes alternativas, diversidad de fuentes (entropía de Shannon sobre las cinco fuentes), nota de resiliencia 0–100, nivel (seguro/atención/estresado/crítico) y movimientos concretos del planificador. Ranking, demo determinista, gráfico generado por el propio código, CLI y API local — todo sin conexión, solo biblioteca estándar de Node, TypeScript con type stripping nativo.

![print](assets/print.png)

![chart](assets/grafico.svg)

## Demo determinista

Fictional fixed data, reference date 2026-12-18, fully offline:

```text
ARA 2061 — Water Futures Planner (demo, 2026-12-18)
- Coastal City 2040        resilience  85.4 watch     coverage 95% gap 19.6 MLD alt 54% diversity 93% -> demand_program
- Rainy Metropolis 2035    resilience  68.4 stressed  coverage 89% gap 76.5 MLD alt 28% diversity 70% -> expand_reuse, desal_backup, demand_program
- Arid Inland 2040         resilience  60.8 critical  coverage 65% gap 91.9 MLD alt 46% diversity 77% -> desal_backup, protect_aquifer, demand_program
- Legacy Network 2026      resilience  34.8 critical  coverage 63% gap 183.8 MLD alt 3% diversity 45% -> fix_leaks, expand_reuse, desal_backup, rain_harvest
4 scenarios · mean coverage 78.0% · best Coastal City 2040 · worst gap 183.8 MLD
```

## Cómo ejecutarlo

```sh
make demo        # deterministic demo
./bin/ara2061 plan exemplo/cenarios.json
make serve       # http://127.0.0.1:20610
make check       # tests + chart diff + demo + example
```

CLI accepts `--lang en|pt|es` and `--version`.

## API local

`GET /api/health` → `{"ok":true,"agente":"ara2061","porta":20610}` · `GET /api/demo` → JSON de la demo · `POST /api/plan` con tu JSON → JSON del análisis. La interfaz web es trilingüe (EN por defecto, PT, ES) con selector visible guardado en localStorage.

## Pruebas

`make check` ejecuta toda la suite de pruebas (incluida la cobertura trilingüe de UI/READMEs), regenera el gráfico y lo compara byte a byte, y ejecuta la demo y el comando principal con el ejemplo incluido.

## Privacidad

Se ejecuta solo en `127.0.0.1:20610`. Sin red externa, sin CDN, sin telemetría, sin cuenta. Tus escenarios nunca salen de tu máquina. Solo biblioteca estándar, cero dependencias.

## Límites honestos

Planificador local de escenarios con promedios anuales simplificados. No sustituye a empresas de agua, reguladores ni a la planificación oficial de escasez; la oferta real depende de hidrología, calidad, energía, costo y ecosistemas, y la seguridad del agua potable sigue normas oficiales.

## Licencia

MIT © 2026 allyxzs. Ver [LICENSE](LICENSE).
