# Sistema de Cadastro para Sorteio

Formulário simples (nome, email, telefone) que salva os dados no Google Sheets
e atribui automaticamente um número da sorte (aleatório, sem repetição, entre 1 e 1000)
a cada pessoa cadastrada.

Arquivos:
- `index.html` → o formulário que a pessoa preenche.
- `Code.gs` → o "servidor" (Google Apps Script) que recebe os dados e escreve na planilha.

## Passo 1 — Criar a planilha

1. Acesse https://sheets.google.com e crie uma planilha nova.
2. Dê um nome a ela, ex: "Sorteio Inforgeneses".
3. Não precisa criar cabeçalhos — o script cria a aba "Cadastros" automaticamente
   na primeira vez que alguém se cadastrar.

## Passo 2 — Colar o script

1. Na planilha, vá em **Extensões > Apps Script**.
2. Apague o conteúdo do arquivo `Code.gs` que abrir e cole o conteúdo do arquivo
   `Code.gs` deste projeto.
3. Salve (ícone de disquete ou Ctrl+S).

## Passo 3 — Publicar como Web App

1. No editor do Apps Script, clique em **Implantar > Nova implantação**.
2. Em "Tipo", escolha **App da Web**.
3. Configure:
   - **Executar como:** Eu (sua conta)
   - **Quem pode acessar:** Qualquer pessoa
4. Clique em **Implantar**.
5. A primeira vez vai pedir para autorizar o script (é seu próprio script, pode aceitar).
6. Copie a **URL do app da Web** gerada (algo como
   `https://script.google.com/macros/s/AKfycb.../exec`).

## Passo 4 — Ligar o formulário à planilha

1. Abra `index.html` em um editor de texto.
2. Encontre a linha:
   ```js
   const URL_WEB_APP = 'COLE_AQUI_A_URL_DO_SEU_WEB_APP';
   ```
3. Substitua pelo link copiado no Passo 3, entre as aspas.
4. Salve o arquivo.

## Passo 5 — Usar

- Abra o `index.html` no navegador (duplo clique no arquivo) para testar localmente.
- Para deixar o link acessível pela internet (ex: para divulgar no WhatsApp/Instagram),
  hospede o `index.html` de forma gratuita, por exemplo no **GitHub Pages**, **Netlify**
  ou **Vercel** — basta subir esse único arquivo.

## Como funciona o número do sorteio

- Cada pessoa recebe um número aleatório entre **1 e 1000** (sem repetir).
- Para mudar essa faixa, edite no `Code.gs`:
  ```js
  var NUMERO_MIN = 1;
  var NUMERO_MAX = 1000;
  ```
  e publique novamente (**Implantar > Gerenciar implantações > editar > Nova versão**).
- Se a pessoa tentar se cadastrar de novo com o mesmo email, o sistema mostra
  o número que ela já tinha, em vez de gerar um novo.

## Fazer o sorteio

Há duas formas:

**1. Direto na planilha** — menu **Sorteio > Sortear vencedor** (criado automaticamente
pelo `Code.gs`). Mostra nome, email, telefone e número do ganhador numa janela.

**2. Na tela `sorteio.html`** (recomendado para exibir numa TV/projetor durante o evento):
- Ela carrega todos os participantes (nome + número) direto da planilha.
- Ao clicar em "Sortear vencedor", faz uma animação passando por nomes aleatórios
  e revela o ganhador.
- Guarda quem já ganhou durante a sessão, para não sortear a mesma pessoa duas vezes
  (útil se houver vários prêmios). Clicar em "Atualizar lista" busca novos cadastros
  feitos durante o evento.
- Certifique-se que a `URL_WEB_APP` no topo do `sorteio.html` é a mesma usada no
  `index.html`.

## Tela de QR Code para a TV (`qrcode.html`)

Essa página mostra um QR Code grande, para exibir numa TV/telão. Quem escanear com
a câmera do celular é levado direto para o formulário de cadastro (`index.html`).

Para funcionar, o QR Code precisa apontar para um **link público** — ou seja,
`index.html` precisa estar hospedado na internet (não pode ser só um arquivo no seu PC,
porque o celular de quem escaneia não tem acesso a ele).

### Hospedando de graça no GitHub Pages

1. Crie uma conta em https://github.com (se ainda não tiver).
2. Crie um repositório novo (botão verde "New"), com nome, por exemplo, `sorteio-inforgeneses`.
   Marque como **Public**.
3. Faça upload dos arquivos `index.html`, `sorteio.html` e `qrcode.html` (arrastando-os
   na página do repositório, em "Add file > Upload files", e depois "Commit changes").
4. Vá em **Settings > Pages** (no menu lateral do repositório).
5. Em "Build and deployment > Source", escolha **Deploy from a branch**.
6. Em "Branch", escolha **main** e a pasta **/(root)**, depois **Save**.
7. Aguarde 1–2 minutos e recarregue a página — vai aparecer um link do tipo:
   ```
   https://seu-usuario.github.io/sorteio-inforgeneses/
   ```
8. O link do formulário de cadastro será:
   ```
   https://seu-usuario.github.io/sorteio-inforgeneses/index.html
   ```
9. Cole esse link no `qrcode.html`, no lugar de `COLE_AQUI_O_LINK_PUBLICO_DO_CADASTRO`,
   e faça upload do arquivo atualizado no mesmo repositório.
10. Abra `https://seu-usuario.github.io/sorteio-inforgeneses/qrcode.html` na TV.

### No dia do evento

1. Deixe `qrcode.html` aberto na TV/telão para as pessoas se cadastrarem.
2. Quando for a hora do sorteio, abra `sorteio.html` (pode ser na mesma TV, trocando
   de aba, ou em outro computador/projetor) e clique em "Sortear vencedor".
