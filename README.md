# MVV Check-in — GS Conf On Fire

Front-end em Next.js + TypeScript + Tailwind + shadcn para o sistema de credenciamento
por QR Code do Ministério Verbo Vivo. Consome a API `gsconf-api` (backend Express já pronto).

## Passo a passo para rodar

### 1. Instalar as dependências

```bash
npm install
```

### 2. Configurar a URL do backend

O arquivo `.env.local` já existe com:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Se o seu backend (`gsconf-api`) rodar em outro endereço/porta, ajuste essa variável.

### 3. Rodar o backend (gsconf-api)

Em outro terminal, na pasta do backend:

```bash
npm install
npm start
```

Ele sobe por padrão na porta **3000**.

### 4. Rodar o front-end

```bash
npm run dev
```

O front sobe na porta **3001** (configurado assim de propósito, já que o backend usa a 3000).
Acesse: http://localhost:3001

## Estrutura do projeto

```
src/
├── app/
│   ├── page.tsx           # Hub inicial (3 acessos)
│   ├── checkin/page.tsx   # Scanner de câmera + modo manual → POST /checkin
│   ├── buscar/page.tsx    # Busca por e-mail/CPF → GET /inscricoes
│   ├── admin/page.tsx     # Sincronizar (POST /sync) e enviar e-mails (POST /send)
│   └── layout.tsx         # Layout raiz, fontes, tema
├── components/
│   ├── ui/                # Componentes shadcn (button, card, input, badge, etc.)
│   ├── qr-scanner.tsx     # Componente de leitura de QR Code via câmera
│   └── site-header.tsx    # Cabeçalho compartilhado
├── lib/
│   ├── api.ts              # Instância axios + tratamento de erro
│   ├── inscricao-service.ts # Funções para os 4 endpoints do backend
│   └── qrcode-parser.ts    # Parser do conteúdo "PEDIDO:x|EMAIL:y|NOME:z"
└── types/
    └── inscricao.ts        # Tipos TypeScript espelhando o backend
```

## Endpoints consumidos (backend gsconf-api)

| Método | Rota          | Uso no front                                  |
|--------|---------------|------------------------------------------------|
| POST   | `/checkin`    | Confirma check-in (via câmera ou manual)       |
| GET    | `/inscricoes` | Busca por e-mail/CPF (`?busca=`)               |
| POST   | `/sync`       | Sincroniza pedidos do WooCommerce              |
| POST   | `/send`       | Dispara e-mails com QR Code pendentes          |

## Observações importantes

- **Câmera exige HTTPS em produção** (fora de `localhost`). Se for hospedar em produção,
  use um domínio com certificado SSL (Vercel, por exemplo, já resolve isso automaticamente).
- O parser do QR Code espera exatamente o formato gerado pelo backend em
  `controller/syncController.js`: `PEDIDO:{id}|EMAIL:{email}|NOME:{nome}`.
- Todos os textos de erro exibidos vêm direto do `message` retornado pela API.
