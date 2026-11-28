const afiliadas = ['BEL', 'CAM', 'CE1', 'CUR', 'GO1', 'MAN', 'RS1', 'SAL', 'SC1', 'VIT'];
const programas = ['BPRA', 'PTV1', 'PTV2'];

export function prepararEnvio({ afiliada, programa, email, nomeOriginal, id }) {
  const prefixo = `${afiliada}_${programa}_${id}`;
  const nomeLimpo = nomeOriginal.normalize('NFC')
    .replace(/[<>:"/\\|?*#%\x00-\x1f]/g, '-')
    .trim()
    .replace(/^[.]+|[.]+$/g, '');
  const extensao = nomeLimpo.match(/\.[a-z0-9]{1,12}$/i)?.[0] ?? '';
  const titulo = extensao ? nomeLimpo.slice(0, -extensao.length) : nomeLimpo;
  const nomeBase = `${prefixo}_base_${Array.from(titulo).slice(0, 100).join('') || 'arquivo'}${extensao}`;
  const nomeFicha = `${prefixo}_contato.json`;

  return {
    nomeBase,
    nomeFicha,
    ficha: { id, afiliada, programa, email, nomeBase },
  };
}

if (typeof document !== 'undefined') {
  const form = document.getElementById('envio');
  const entrega = document.getElementById('entrega');
  const campos = {
    afiliada: document.getElementById('afiliada'),
    programa: document.getElementById('programa'),
    email: document.getElementById('email'),
    arquivo: document.getElementById('arquivo'),
  };

  for (const [campo, opcoes] of [[campos.afiliada, afiliadas], [campos.programa, programas]]) {
    for (const opcao of opcoes) campo.add(new Option(opcao, opcao));
  }

  const urls = [];
  function limparDownloads() {
    for (const url of urls) URL.revokeObjectURL(url);
    urls.length = 0;
    entrega.hidden = true;
    for (const tipo of ['base', 'ficha']) {
      document.getElementById(tipo).removeAttribute('href');
    }
  }

  function prepararDownload(tipo, conteudo, nome) {
    const link = document.getElementById(tipo);
    const url = URL.createObjectURL(conteudo);
    urls.push(url);
    link.href = url;
    link.download = nome;
    document.getElementById(`nome-${tipo}`).textContent = nome;
  }

  form.addEventListener('input', limparDownloads);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    limparDownloads();

    const arquivo = campos.arquivo.files[0];
    const envio = prepararEnvio({
      afiliada: campos.afiliada.value,
      programa: campos.programa.value,
      email: campos.email.value.trim(),
      nomeOriginal: arquivo.name,
      id: crypto.randomUUID(),
    });
    const ficha = new Blob([JSON.stringify(envio.ficha, null, 2)], { type: 'application/json' });

    prepararDownload('base', arquivo, envio.nomeBase);
    prepararDownload('ficha', ficha, envio.nomeFicha);
    entrega.hidden = false;
    document.getElementById('titulo-entrega').focus();
  });
}
