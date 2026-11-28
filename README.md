# Portal de recebimento de bases

Portal estático em português para identificar materiais jornalísticos e encaminhar o envio à página de solicitação de arquivos do OneDrive.

## Executar e publicar

Na pasta do projeto, execute `python3 -m http.server 8000 --bind 127.0.0.1` e abra `http://127.0.0.1:8000`. Use uma hospedagem HTTPS aprovada, com acesso anônimo, e publique `index.html`, `portal.css` e `portal.js` juntos. O portal funciona sem dependências externas.

No GitHub Pages, use **Settings → Pages → Deploy from a branch** e selecione **main / (root)**.

Para ativar o envio, abra a pasta de destino no OneDrive corporativo e gere o endereço com a opção **Solicitar arquivos**. O administrador do Microsoft 365 precisa permitir essa modalidade no tenant. Em `index.html`, substitua o parágrafo com ID `envio-pendente` por um link com o texto “Abrir OneDrive em nova aba” e os atributos `target="_blank" rel="noopener noreferrer"`. Antes de divulgar, abra o portal publicado e o link em janela anônima, envie uma base de teste e sua ficha, e confirme na pasta que ambos chegaram e que a sessão anônima não consegue listar os arquivos.

## Fluxo e alertas

O portal gera dois downloads no dispositivo: a base com seu conteúdo original e a ficha JSON com o e-mail de contato. Ambos têm o prefixo `AFILIADA_PROGRAMA_UUID`. Quem envia seleciona os dois arquivos na página do OneDrive. O portal não recebe confirmação dessa página. O OneDrive pode acrescentar ao nome o identificador do remetente. O UUID continua disponível para correlacionar a base com a ficha.

A equipe com acesso à pasta pode usar o e-mail da ficha para comunicar problemas no material recebido. Para automatizar essa etapa, configure um fluxo agendado no Power Automate com acesso à pasta e uma conexão de envio de e-mails corporativa:

1. Liste as fichas com o sufixo `_contato.json` e leia o e-mail e o UUID do JSON. Procure a base correspondente pelo UUID seguido de `_base_`, mesmo quando o OneDrive acrescentar um prefixo.
2. Aguarde um intervalo definido pela equipe antes de tratar um arquivo ausente, pois os dois podem chegar em momentos diferentes. Aplique as validações de conteúdo exigidas pela operação.
3. Quando houver pendência, envie uma mensagem com o identificador e o motivo. Registre o UUID e o resultado em armazenamento restrito para evitar alertas duplicados nas próximas execuções. Use um remetente autorizado e limite os envios para evitar abuso por endereços informados em um formulário público.
4. Teste uma entrega completa e uma ficha sem base. Se nem a ficha chegar ao OneDrive, o fluxo não terá o contato. Para alertar sobre essa situação seria necessário registrar o e-mail em um serviço separado antes do upload.

O fluxo de alertas é uma configuração no ambiente Microsoft 365 e não é instalado pelo portal. Restrinja o acesso à pasta à equipe responsável, pois as fichas contêm e-mails.
