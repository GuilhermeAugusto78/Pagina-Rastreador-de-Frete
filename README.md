<img src="assets/preview.png" alt="foto do começo da pagina" />

# Página de Rastreio de Pedidos — E-commerce

Página de rastreamento de pedidos para loja online, com consulta por código, linha do tempo de status, histórico de eventos e mapa do destino. Projeto de portfólio de desenvolvimento de e-commerce.

## Sobre o projeto

Depois da compra, a maior dúvida do cliente é "cadê meu pedido?". Esta página responde isso dentro da própria loja: o cliente informa o código de rastreamento, escolhe a transportadora (ou deixa a detecção automática) e vê em que etapa o pedido está, sem precisar sair para o site da transportadora.

## Funcionalidades

- **Consulta por código de rastreamento** com validação e estados de carregamento/erro
- **Detecção automática de transportadora** pelo padrão do código: SPX Express (Shopee), Correios, Jadlog e Loggi
- **Linha do tempo em 5 etapas:** pedido realizado → pronto → em trânsito → saiu para entrega → entregue, com datas de cada etapa
- **Histórico de eventos** do envio, do mais recente ao mais antigo
- **Mapa do destino** incorporado, com link para abrir no Google Maps
- **Itens do pedido** exibidos junto ao status
- **Modo demonstração** com códigos de exemplo, para testar sem API
- **Backend em Node.js** (`server.js`) que serve a página e expõe a rota `/api/track`, mantendo as chaves de API fora do navegador

## Integração com APIs de rastreamento

O servidor suporta três provedores, configuráveis por variável de ambiente:

| Provedor | Variável | Uso |
|---|---|---|
| `mock` | — | Dados locais de demonstração |
| `track123` | `TRACK123_API_SECRET` | Consulta real via Track123 |
| `17track` | `SEVENTEENTRACK_TOKEN` | Consulta real via 17TRACK |

Os status retornados pelas APIs são traduzidos e mapeados para as 5 etapas da linha do tempo.

## Estrutura do projeto

```
.
├── index.html      # página de rastreio (cabeçalho da loja, formulário e resultado)
├── styles.css      # estilos responsivos
├── app.js          # frontend: consulta, linha do tempo, eventos e mapa
├── server.js       # servidor Node.js + rota /api/track
├── .env.example    # modelo de configuração (copie para .env)
└── .gitignore
```

## Como rodar localmente

Requer Node.js instalado.

```bash
git clone https://github.com/GuilhermeAugusto78/Pagina-Rastreador-de-Frete.git
cd Pagina-Rastreador-de-Frete
cp .env.example .env
node server.js
# depois acesse http://localhost:3000
```

Sem preencher nenhuma chave, o projeto roda em modo `mock` com os códigos de demonstração da própria página. Para rastreio real, defina `TRACKING_PROVIDER=track123` ou `17track` no `.env` e preencha a chave correspondente.

> **Segurança:** o arquivo `.env` contém chaves secretas e nunca deve ser enviado ao GitHub — ele já está no `.gitignore`. Compartilhe apenas o `.env.example`, sem valores reais.

## Tecnologias

- **HTML5** semântico e **CSS3** responsivo
- **JavaScript** puro (vanilla) no frontend, com `fetch` e tratamento de estados
- **Node.js** sem dependências externas no backend (módulos `http`, `fs` e `path`)
- APIs de rastreamento Track123 e 17TRACK

## Autor

**Guilherme Augusto** — desenvolvedor de e-commerce em formação, com experiência prática operando loja própria na Shopify e como seller em marketplace.

- GitHub: [@GuilhermeAugusto78](https://github.com/GuilhermeAugusto78)
