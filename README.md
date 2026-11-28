# Portal de recebimento de bases

Portal estático em português para identificar materiais jornalísticos e encaminhar o envio à página de solicitação de arquivos do OneDrive.

## Executar e publicar

Na pasta do projeto, execute `python3 -m http.server 8000 --bind 127.0.0.1` e abra `http://127.0.0.1:8000`. Use uma hospedagem HTTPS aprovada, com acesso anônimo, e publique `index.html`, `portal.css`, `portal.js`, `cabecalho.js` e `logo-tvglobo.png` juntos. O portal funciona sem dependências externas.

No GitHub Pages, use **Settings → Pages → Deploy from a branch** e selecione **main / (root)**.

O botão de envio em `index.html` abre a página **Solicitar arquivos** do OneDrive. Se o link mudar, atualize o endereço do botão.

## Fluxo de envio

O portal aceita arquivos com extensão `.mxf` ou `.mov`. Ele prepara uma cópia com o mesmo conteúdo com o nome no formato `AFILIADA_PROGRAMA_NOMEORIGINAL_EMAIL.extensão`. O e-mail é obrigatório e fica visível no nome do arquivo. Caracteres incompatíveis com o OneDrive são representados por `~` seguido de dois dígitos hexadecimais. O bloco de envio aparece quando o usuário aciona o download. Depois que o download terminar, o usuário abre o OneDrive, seleciona o arquivo renomeado e aguarda a confirmação.

Para validar uma entrega, use o portal em janela anônima, envie uma base de teste e confirme na pasta que ela chegou com o nome no formato esperado. A seleção de formatos vale no portal. A página de solicitação do OneDrive é separada e controla o próprio upload.
