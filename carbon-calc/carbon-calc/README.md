# CarbonCalc — o que o projeto contém e como funciona

Este repositório é uma aplicação web front-end (arquivos estáticos) que calcula emissões de CO₂ para viagens. Abaixo está a descrição objetiva e profissional do que existe no código e como cada peça funciona.

## Estrutura do projeto

```
carbon-calc/
├── index.html             # Página principal (formulário e estrutura)
├── css/
│   └── style.css          # Estilos e tokens (tema claro/escuro via classe `.light-theme`)
├── js/
│   ├── routes-data.js     # Rotas pré-definidas e funções utilitárias (fallback)
│   ├── config.js          # Configurações, CITY_COORDS, autofill e chamadas às APIs externas
│   ├── calculator.js      # Lógica de cálculo de emissões e créditos
│   ├── ui.js              # Funções para formatar e renderizar resultados e estados de loading
│   └── app.js             # Inicialização, eventos de formulário e controle de tema
├── README.md              # Documentação (este arquivo)
└── LICENSE                # Licença MIT
```

## O que cada arquivo faz

- `index.html`
  - Contém o formulário com campos `origin`, `destination`, `distance` (auto-preenchido), seletor de modo de transporte e botão de calcular.
  - Inclui `datalist#cities` para autocomplete e um botão `#theme-toggle` que alterna a classe `.light-theme` no `document.documentElement`.

- `css/style.css`
  - Define variáveis CSS (cores, espaçamento, sombras) e inclui um bloco `.light-theme` com overrides para o tema claro.
  - Responsividade, layout e pequenos efeitos (glass, animações suaves) estão implementados aqui.

- `js/routes-data.js`
  - Contém um array `routes` com pares de cidades e distâncias aproximadas (usado como fallback quando APIs externas falham).
  - Exporta `RoutesDB.getAllCities()` e `RoutesDB.findDistance(origin, destination)`.

- `js/config.js`
  - Define `CONFIG` com fatores de emissão (`EMISSION_FACTORS`), `TRANSPORT_MODES`, `CARBON_CREDIT` e `CITY_COORDS` (dicionário local de cidades → [lon,lat]).
  - `populateDatalist()` preenche o `datalist` e uma lista visível de cidades suportadas.
  - `findCoordsForCity(name)` tenta: 1) lookup direto em `CITY_COORDS`; 2) comparação normalizada (removendo acentos); 3) fallback de geocoding via Nominatim quando necessário.
  - `getDistanceFromAPI(origin,destination)` usa as coordenadas retornadas por `findCoordsForCity()` para chamar o endpoint público OSRM e retornar a distância em km.
  - `setupDistanceAutofill()` escuta `input`, `change` e `blur` em `#origin` e `#destination`, exibe estado de busca via `UI.showDistanceLoading()` e preenche `#distance` com o resultado (ou fallback do `RoutesDB`).

- `js/calculator.js`
  - Define `Calculator.calculateEmission(mode, distance)` que retorna kg CO₂.
  - `calculateAllModes(distance)` retorna as emissões para todos os modos.
  - `calculateCarbonCredits(kg)` e `estimateCreditPrice(credits)` convertem kg → créditos e calculam custo aproximado.

- `js/ui.js`
  - Funções utilitárias para formatar números e moedas (`Intl.NumberFormat` pt-BR).
  - `showLoading()` / `hideLoading()` para o botão de calcular.
  - `showDistanceLoading()` / `hideDistanceLoading()` para indicar estado de busca de rota.
  - Renderização de resultados: `renderResults()`, `renderComparison()`, `renderCarbonCredits()`.

- `js/app.js`
  - Inicializa a aplicação em `DOMContentLoaded`: chama `populateDatalist()` e `setupDistanceAutofill()`.
  - Tratador do `submit` do formulário: valida campos, assegura `distance` (tenta `getDistanceFromAPI()` se necessário), chama o `Calculator`, e exibe resultados via `UI`.
  - Implementa alternância de tema (`#theme-toggle`) e persiste a escolha em `localStorage` (`carboncalc-theme`).

## Fluxo de funcionamento (resumido e preciso)

1. Usuário preenche `Origem` e `Destino` (ou seleciona do `datalist`).
2. Enquanto digita, `setupDistanceAutofill()` tenta preencher automaticamente a `distance`:
   - Primeiro verifica `CITY_COORDS` (lookup local).
   - Se não houver, faz normalização (remoção de acentos) e tenta novamente.
   - Se ainda não encontrar, chama Nominatim (geocoding) para obter coordenadas.
   - Com coordenadas, chama OSRM para obter distância da rota (em km).
   - Se OSRM falhar, consulta `RoutesDB.findDistance()` como último recurso.
3. Com a distância disponível e o modo escolhido, o `Calculator` multiplica distância × fator (kg/km) para obter kg CO₂.
4. A UI mostra o resultado, comparação entre modos e estimativa de créditos de carbono e custo.

## APIs externas usadas (apenas as que o código chama)

- **Nominatim (OpenStreetMap)** — usado no `config.js` como fallback para transformar nomes de lugar em coordenadas (geocoding).
- **OSRM (router.project-osrm.org)** — usado para obter a distância da rota entre duas coordenadas.

Observação: o projeto usa endpoints públicos (sem chave). O frontend faz chamadas diretas a esses serviços — por isso existe um fallback local (`routes-data.js`) para casos em que as APIs não respondem.

## Como rodar localmente (apenas o que é necessário)

- Você pode abrir o arquivo `index.html` diretamente no navegador para testar a interface.
- Para evitar limitações do navegador ao abrir arquivos locais, é comum usar um servidor HTTP local; utilize uma ferramenta de confiança e siga boas práticas de segurança.
- Observação: se pretende usar o recurso de autopreenchimento (que consulta OSRM/Nominatim), o navegador precisa ter acesso à Internet e os serviços públicos devem estar disponíveis.

## Considerações técnicas rápidas (apenas o que está no código)

- O projeto é **frontend-only**: não há servidor backend no repositório.
- Chamadas externas ao Nominatim/OSRM são feitas diretamente do navegador.
- Há um conjunto local de coordenadas e rotas (`CITY_COORDS` e `RoutesDB`) para reduzir dependência imediata das APIs.
- Tema claro/escuro é controlado pela classe `.light-theme` no elemento `:root` e a preferência é salva em `localStorage`.

## Limitações (diretas ao código)

- Dependência de serviços públicos (Nominatim/OSRM) para rotas e geocoding.
- Lista local de cidades (`CITY_COORDS`) não é exaustiva — geocoding é o fallback.
- Não há cache persistente além de `localStorage` para o tema; respostas de geocoding/roteamento não são armazenadas no projeto atual.

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript (Vanilla ES6+)
- Intl API
- LocalStorage
- Nominatim (OpenStreetMap)
- OSRM (router.project-osrm.org)
- RoutesDB (fallback local)


