const afiliadas = ['BEL', 'CAM', 'CE1', 'CUR', 'GO1', 'MAN', 'RS1', 'SAL', 'SC1', 'VIT'];
const programas = ['BPRA', 'PTV1', 'PTV2'];
const formatos = ['.mxf', '.mov'];
const erroFormato = 'Selecione um arquivo .mxf ou .mov.';

function extensaoAceita(nome) {
  return formatos.includes(nome.slice(-4).toLowerCase());
}

export function prepararEnvio({ afiliada, programa, nomeOriginal, id }) {
  if (!extensaoAceita(nomeOriginal)) return null;

  const extensao = nomeOriginal.slice(-4);
  const titulo = nomeOriginal.slice(0, -4).normalize('NFC')
    .replace(/[<>:"/\\|?*#%\x00-\x1f]/g, '-')
    .trim()
    .replace(/^[.]+|[.]+$/g, '');
  const nomeBase = Array.from(titulo).slice(0, 100).join('') || 'arquivo';
  return `${nomeBase}_${afiliada}_${programa}_${id}${extensao}`;
}

if (typeof document !== 'undefined') {
  const form = document.getElementById('envio');
  const download = document.getElementById('download');
  const entrega = document.getElementById('entrega');
  const base = document.getElementById('base');
  const campos = {
    afiliada: document.getElementById('afiliada'),
    programa: document.getElementById('programa'),
    arquivo: document.getElementById('arquivo'),
  };

  for (const [campo, opcoes] of [[campos.afiliada, afiliadas], [campos.programa, programas]]) {
    for (const opcao of opcoes) campo.add(new Option(opcao, opcao));
  }

  let urlDownload;
  function limparDownload() {
    if (urlDownload) URL.revokeObjectURL(urlDownload);
    urlDownload = undefined;
    base.removeAttribute('href');
    download.hidden = true;
    entrega.hidden = true;
  }

  function validarFormato() {
    const arquivo = campos.arquivo.files[0];
    campos.arquivo.setCustomValidity(arquivo && !extensaoAceita(arquivo.name) ? erroFormato : '');
    return campos.arquivo.reportValidity();
  }

  form.addEventListener('input', limparDownload);
  campos.arquivo.addEventListener('change', validarFormato);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    limparDownload();
    if (!validarFormato()) return;

    const arquivo = campos.arquivo.files[0];
    const nomeBase = prepararEnvio({
      afiliada: campos.afiliada.value,
      programa: campos.programa.value,
      nomeOriginal: arquivo.name,
      id: crypto.randomUUID(),
    });

    urlDownload = URL.createObjectURL(arquivo);
    base.href = urlDownload;
    base.download = nomeBase;
    document.getElementById('nome-base').textContent = nomeBase;
    download.hidden = false;
    document.getElementById('titulo-download').focus();
  });

  base.addEventListener('click', () => {
    if (urlDownload) entrega.hidden = false;
  });
}
