# Finanças no Claude

Converse com o Claude sobre o seu dinheiro de verdade: saldos, extratos, faturas de cartão, investimentos e empréstimos de todos os seus bancos, pelo **Open Finance**.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMateusSchulz%2Ffinancas-claude-mcp&project-name=financas-mcp&repository-name=financas-mcp&env=PLUGGY_CLIENT_ID,PLUGGY_CLIENT_SECRET,MCP_BEARER_TOKEN,PLUGGY_ITEM_IDS&envDescription=Client%20ID%20e%20Client%20Secret%20da%20Pluggy%2C%20o%20token%20gerado%20para%20o%20conector%20e%20os%20Item%20IDs%20dos%20seus%20bancos%20separados%20por%20v%C3%ADrgula.&envLink=https%3A%2F%2Fgithub.com%2FMateusSchulz%2Ffinancas-claude-mcp%23campos-pedidos-pela-vercel)

- **Não precisa programar.** Tudo é feito clicando, em telas da Pluggy, da Vercel e do Claude. Sem terminal.
- **Só leitura.** Não existe PIX, transferência nem pagamento. O Claude consegue ver, nunca mexer.
- **Grátis para uso pessoal.** Meu Pluggy, GitHub e o plano Hobby da Vercel.
- **Seu, e só seu.** Cada pessoa publica o próprio servidor, na própria conta, com as próprias chaves.

Exemplos do que dá para perguntar depois:

> "Quanto gastei com mercado em outubro, somando todos os cartões?"
> "O que tem na fatura do cartão que vence em dezembro? Separe compras novas de parcelas antigas."
> "Quais assinaturas eu pago todo mês e quais subiram de preço?"

---

## Como funciona

```mermaid
flowchart LR
    bancos["🏦 Seus bancos<br/>contas, cartões, investimentos"]
    subgraph pluggy ["Pluggy"]
        direction LR
        meu["📲 Meu Pluggy<br/>você autoriza aqui"]
        api["🔌 API da Pluggy"]
        meu --> api
    end
    subgraph vercel ["Sua conta na Vercel"]
        servidor["🖥️ Seu servidor<br/>somente leitura"]
    end
    claude["💬 Claude<br/>você pergunta aqui"]

    bancos -->|"Open Finance"| meu
    api -->|"Client ID e Secret"| servidor
    servidor -->|"🔒 token"| claude

    classDef banco fill:#e6f1fb,stroke:#185fa5,color:#0c447c
    classDef plug fill:#e1f5ee,stroke:#0f6e56,color:#085041
    classDef srv fill:#f1efe8,stroke:#444441,color:#2c2c2a
    classDef cl fill:#faece7,stroke:#993c1d,color:#712b13
    class bancos banco
    class meu,api plug
    class servidor srv
    class claude cl
```

1. Você autoriza seus bancos no **Meu Pluggy** (o mesmo Open Finance que outros apps usam).
2. O botão acima publica **um servidor só seu** na Vercel, copiando este repositório para a **sua** conta do GitHub.
3. Você adiciona esse servidor como **conector** no Claude, protegido por um token que só você tem.

Este repositório é só o **molde**: ninguém usa a conta de quem criou, e quem criou não vê nada de quem usa.

---

## Passo a passo (~1h na primeira vez)

Use um computador com navegador. Tenha à mão os apps dos seus bancos no celular, para autorizar o Open Finance.

### 1. Pluggy: conectar os bancos e pegar as credenciais (~30 min)

1. Crie a conta no [meu.pluggy.ai](https://meu.pluggy.ai) e **conecte seus bancos**.
2. Crie a conta no [dashboard.pluggy.ai](https://dashboard.pluggy.ai). Começa um teste de 15 dias; segundo o projeto original, você continua acessando os seus dados depois dele.
3. **Antes de criar a aplicação**, vá em **Customize** e adicione o conector **MeuPluggy**. Se pular isso, ele não aparece depois.
4. Crie uma **Development Application** e guarde o **Client ID** e o **Client Secret** no seu gerenciador de senhas.
5. Abra a aplicação **Demo** e vincule a sua conta do Meu Pluggy. **Repita para cada banco**: a Pluggy cria 1 "item" por banco.
6. Clique em **Copiar Item ID** em cada banco e anote. Os Item IDs não são segredo.

### 2. Contas no GitHub e na Vercel (~5 min)

- **GitHub:** se não tiver, crie em [github.com/signup](https://github.com/signup). É onde fica a sua cópia do código.
- **Vercel:** não precisa criar antes. No botão, escolha **Continue with GitHub** e o plano **Hobby**.
- Ative a verificação em duas etapas (2FA) nas duas contas.

### 3. Gerar o token do conector (~1 min)

O token é a "senha" que o Claude usa para falar com o seu servidor.

- **Mais fácil:** abra o [Gerador de token](https://claude.ai/artifact/Ubd1tBER9XgUv15Bh2dd7T). Ele cria a chave no seu navegador (nada é enviado) e mostra duas linhas prontas: **Para a Vercel** e **Para o Claude**.
- **Ou:** gere no seu gerenciador de senhas uma senha aleatória de **48 caracteres, só letras e números**. No Claude, você vai usar `Bearer ` + essa senha.

Guarde o token no gerenciador de senhas antes de seguir.

### 4. Publicar com o botão (~10 min)

1. Clique em **Deploy with Vercel**, no topo desta página.
2. Entre com o GitHub e confirme o nome do repositório. A Vercel cria a sua cópia.
3. Preencha os campos (detalhes logo abaixo) e clique em **Deploy**.
4. Espere uns 2 minutos e copie o endereço do projeto, algo como `https://financas-mcp-xxxx.vercel.app`.

**Teste:** abra `https://<seu-projeto>.vercel.app/mcp` no navegador.

- `{"error":"unauthorized"}` = **certo**. Sem token, ninguém entra.
- `{"error":"server not configured"}` = algum campo ficou errado. Corrija em **Settings › Environment Variables** e depois clique em **Deployments › ⋯ › Redeploy**.

### 5. Conectar no Claude (~5 min)

1. No Claude, vá em **Conectores › Adicionar conector personalizado** (fica em Personalizar ou Configurações).
2. **Nome:** Finanças. **URL:** `https://<seu-projeto>.vercel.app/mcp`
3. **Autenticação: sem login.** Não escolha OAuth.
4. **Cabeçalho da requisição:** nome `Authorization`, valor = a linha **Para o Claude** do gerador (`Bearer ...`).
5. Salve, ative o conector numa conversa e peça: *"Liste minhas conexões do conector Finanças."*

Pronto: devem aparecer seus bancos, com status e a data da última atualização.

---

## Campos pedidos pela Vercel

| Campo | O que colar | Segredo? |
|---|---|---|
| `PLUGGY_CLIENT_ID` | Client ID da Development Application | Sim |
| `PLUGGY_CLIENT_SECRET` | Client Secret da mesma aplicação | Sim |
| `MCP_BEARER_TOKEN` | A linha **Para a Vercel** do gerador (mínimo 32 caracteres) | Sim |
| `PLUGGY_ITEM_IDS` | Os Item IDs separados por vírgula, **sem espaços**: `id1,id2,id3` | Não |

Opcionais, em **Settings › Environment Variables** (depois, faça **Redeploy**):

| Campo | Para quê | Exemplo |
|---|---|---|
| `PLUGGY_ITEM_LABELS` | Dar nome a um banco que aparece genérico | `id1=Nubank,id2=C6` |
| `PLUGGY_HISTORY_MONTHS` | Meses de histórico (padrão: 12) | `24` |

---

## Dicas de uso

- **Os dados atualizam 1 vez por dia.** Para forçar, reconecte o banco em meu.pluggy.ai.
- **Total parecendo baixo?** Peça "liste minhas conexões": um banco com `LOGIN_ERROR` ou `OUTDATED` some das outras respostas.
- **PARCIAL ou INCOMPLETO** no começo de uma resposta: faltam linhas ou bancos. Peça um período menor.
- **No cartão, a data é a do lançamento**, não a da compra: a parcela de uma compra antiga cai no mês atual.
- **A categoria do banco costuma vir errada.** Peça para o Claude classificar pela descrição de cada compra.
- **Não é gasto:** pagamento de fatura, transferência entre contas suas e aplicação em investimento.
- **Peça contas com código**, não de cabeça: um mês tem centenas de lançamentos.
- Análises prontas: `analise_mensal`, `fatura_cartao`, `revisao_assinaturas` e `saude_financeira`.

---

## Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| O conector MeuPluggy não aparece na Pluggy | A aplicação foi criada antes de adicioná-lo | Adicione em **Customize** e crie a aplicação de novo |
| Só um banco aparece | Faltou vincular os outros na Demo | Vincule **cada banco** e inclua todos os Item IDs |
| Conector fica "Login necessário" | Foi salvo com OAuth | Remova e adicione de novo com **sem login** + cabeçalho |
| `server not configured` | Campo vazio ou errado (ex.: espaço entre os IDs) | Corrija em **Environment Variables** e faça **Redeploy** |
| Mudei uma variável e nada mudou | A Vercel só usa o valor novo num deploy novo | **Deployments › ⋯ › Redeploy** |
| `unauthorized` mesmo com o conector configurado | Token diferente nos dois lugares | Cole o mesmo token na Vercel e no Claude, com `Bearer ` só no Claude |
| A compra não aparece hoje | Atualização é diária | Espere o dia seguinte ou reconecte o banco |

---

## Segurança

- **Nunca cole** o Client Secret nem o token no chat, em mensagens ou em arquivos.
- **Se o token vazar:** gere outro, troque em **Settings › Environment Variables › MCP_BEARER_TOKEN**, faça **Redeploy** e atualize o cabeçalho no Claude.
- **O código não registra o token:** os logs mostram só se o cabeçalho veio e o tamanho dele.
- **Seus dados passam** pela Pluggy, pela sua conta da Vercel e pelo Claude. Se isso não for aceitável para você, não use.
- **Para desligar:** remova o conector no Claude, apague o projeto na Vercel (**Settings › Delete Project**) e desconecte os bancos no Meu Pluggy.

---

## O que tem neste repositório

| Arquivo | Para quê |
|---|---|
| `api/mcp.js` | Adaptador que faz o servidor rodar na Vercel e exige o token em cada pedido |
| `package.json` | Dependências, com o servidor original **travado num commit revisado** |
| `vercel.json` | Configuração da função e do endereço `/mcp` |

O servidor em si é o [pluggy-mcp-server](https://github.com/brunopedrazza/pluggy-mcp-server), de Bruno Pedrazza, no commit `946f2ee`. O adaptador:

- lê as credenciais só das variáveis de ambiente da Vercel;
- compara o token de forma segura (tempo constante);
- aceita o cabeçalho com ou sem `Bearer `;
- responde 401 **sem** `WWW-Authenticate`, porque com esse cabeçalho o Claude tenta login OAuth e não conecta.

Atualizações deste molde não chegam sozinhas na sua cópia. Para atualizar o servidor, troque o commit no `package.json` da sua cópia **só depois de ler o que mudou** no projeto original.

---

## Créditos e licença

- [pluggy-mcp-server](https://github.com/brunopedrazza/pluggy-mcp-server) © 2026 Bruno Pedrazza, licença MIT.
- Adaptador para a Vercel e este guia © 2026 Mateus Schulz, licença MIT (veja `LICENSE`).

Projeto independente, sem vínculo com a Pluggy, a Vercel ou a Anthropic. Use por sua conta e risco.
