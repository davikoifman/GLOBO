const afiliadas = ['BEL', 'CAM', 'CE1', 'CUR', 'GO1', 'MAN', 'RS1', 'SAL', 'SC1', 'VIT'];
const programas = ['BPRA', 'PTV1', 'PTV2'];
const formatos = ['.mxf', '.mov'];
const erroFormato = 'Selecione um arquivo .mxf ou .mov.';
const identificadorAntigo = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

function extensaoAceita(nome) {
  return formatos.includes(nome.slice(-4).toLowerCase());
}

export function prepararEnvio({ afiliada, programa, nomeOriginal, email }) {
  if (!extensaoAceita(nomeOriginal)) return null;

  const extensao = nomeOriginal.slice(-4);
  const titulo = nomeOriginal.slice(0, -4).trim().normalize('NFC')
    .split('_')
    .filter((parte) => !identificadorAntigo.test(parte))
    .join('_')
    .replace(/[<>:"/\\|?*#%\x00-\x1f]/g, '-')
    .trim()
    .replace(/^[.]+|[.]+$/g, '');
  // Escape reversível para caracteres incompatíveis com nomes no OneDrive.
  const contato = email.trim().replace(/[~<>:"/\\|?*#%]/g, (caractere) =>
    `~${caractere.charCodeAt(0).toString(16).padStart(2, '0')}`
  );
  const prefixo = `${afiliada}_${programa}_`;
  const sufixo = `_${contato}${extensao}`;
  const limiteTitulo = Math.min(100, 255 - prefixo.length - sufixo.length);
  if (limiteTitulo < 1) return null;

  const nomeBase = titulo.slice(0, limiteTitulo).replace(/[\uD800-\uDBFF]$/, '')
    || 'arquivo'.slice(0, limiteTitulo);
  return `${prefixo}${nomeBase}${sufixo}`;
}

if (typeof document !== 'undefined') {
  const form = document.getElementById('envio');
  const download = document.getElementById('download');
  const entrega = document.getElementById('entrega');
  const base = document.getElementById('base');
  const nomeExibido = document.getElementById('nome-base');
  const abrirOneDrive = document.getElementById('abrir-onedrive');
  const outraBase = document.getElementById('outra-base');
  const ajudaOneDrive = document.getElementById('ajuda-onedrive');
  const statusLinkOneDrive = document.getElementById('status-link-onedrive');
  const campos = {
    afiliada: document.getElementById('afiliada'),
    programa: document.getElementById('programa'),
    arquivo: document.getElementById('arquivo'),
    email: document.getElementById('email'),
  };

  for (const [campo, opcoes] of [[campos.afiliada, afiliadas], [campos.programa, programas]]) {
    for (const opcao of opcoes) campo.add(new Option(opcao, opcao));
  }

  let urlDownload;
  function limparDownload() {
    if (urlDownload) URL.revokeObjectURL(urlDownload);
    urlDownload = undefined;
    base.removeAttribute('href');
    base.removeAttribute('download');
    nomeExibido.textContent = '';
    download.hidden = true;
    entrega.hidden = true;
    outraBase.hidden = true;
    ajudaOneDrive.open = false;
    statusLinkOneDrive.textContent = '';
  }

  function validarFormato() {
    const arquivo = campos.arquivo.files[0];
    campos.arquivo.setCustomValidity(arquivo && !extensaoAceita(arquivo.name) ? erroFormato : '');
    return campos.arquivo.reportValidity();
  }

  function mostrarEtapa(secao) {
    secao.hidden = false;
    document.getElementById(secao.getAttribute('aria-labelledby')).focus({ preventScroll: true });
    const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    secao.scrollIntoView({ behavior: movimentoReduzido ? 'instant' : 'smooth', block: 'start' });
  }

  form.addEventListener('input', limparDownload);
  campos.arquivo.addEventListener('change', validarFormato);
  campos.email.addEventListener('input', () => campos.email.setCustomValidity(''));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    limparDownload();
    if (!validarFormato()) return;

    const arquivo = campos.arquivo.files[0];
    const nomeBase = prepararEnvio({
      afiliada: campos.afiliada.value,
      programa: campos.programa.value,
      nomeOriginal: arquivo.name,
      email: campos.email.value,
    });

    if (!nomeBase) {
      campos.email.setCustomValidity('O e-mail é longo demais para o nome do arquivo. Informe outro endereço.');
      campos.email.reportValidity();
      return;
    }

    urlDownload = URL.createObjectURL(arquivo);
    base.href = urlDownload;
    base.download = nomeBase;
    nomeExibido.textContent = nomeBase;
    mostrarEtapa(download);
  });

  base.addEventListener('click', () => {
    if (!urlDownload) return;

    mostrarEtapa(entrega);
  });

  abrirOneDrive.addEventListener('click', () => {
    outraBase.hidden = false;
    outraBase.scrollIntoView({ block: 'nearest' });
  });

  document.getElementById('copiar-onedrive').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(abrirOneDrive.href);
      statusLinkOneDrive.textContent = 'Link copiado.';
    } catch {
      statusLinkOneDrive.textContent = 'Use o menu do link “Abrir OneDrive em nova aba” para copiar o endereço.';
    }
  });

  outraBase.addEventListener('click', () => {
    form.reset();
    campos.arquivo.setCustomValidity('');
    campos.email.setCustomValidity('');
    limparDownload();
    campos.afiliada.focus();
  });
}
