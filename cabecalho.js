const canvas = document.querySelector('.onda-de-dados');
const contexto = canvas.getContext('2d');
const cabecalho = canvas.parentElement;

if (contexto) {
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
  const ciclo = 24000;
  const volta = Math.PI * 2;
  const raioInteracao = 130;
  const particulas = Array.from({ length: 1300 }, (_, indice) => ({
    x: Math.random(),
    desvio: (Math.random() - Math.random()) * (indice % 3 === 0 ? 0.48 : 0.16),
    raio: indice % 5 === 0 ? 2 + Math.random() * 4 : 0.7 + Math.random() * 1.7,
    brilho: 0.3 + Math.random() * 0.65,
    fase: Math.random() * volta,
    velocidade: indice % 5 === 0 ? 2 : 1,
  }));

  const luz = document.createElement('canvas');
  luz.width = luz.height = 48;
  const pincel = luz.getContext('2d');
  const halo = pincel.createRadialGradient(24, 24, 0, 24, 24, 24);
  halo.addColorStop(0, '#c9faff');
  halo.addColorStop(0.24, '#38dfff');
  halo.addColorStop(0.52, '#168dff9c');
  halo.addColorStop(1, '#168dff00');
  pincel.fillStyle = halo;
  pincel.fillRect(0, 0, 48, 48);

  let largura;
  let altura;
  let quadro;
  let inicio;
  let quadroAnterior;
  let cursorX = 0;
  let cursorY = 0;
  let cursorAtivo = false;
  let intensidadeCursor = 0;

  function desenhar(tempo) {
    const fase = tempo / ciclo;
    contexto.clearRect(0, 0, largura, altura);
    const quantidade = Math.min(particulas.length, Math.round(500 + largura * 0.58));

    for (let indice = 0; indice < quantidade; indice++) {
      const particula = particulas[indice];
      const x = ((particula.x + fase * particula.velocidade) % 1) * (largura + 32) - 16;
      const onda = Math.sin(x / 165 - fase * volta) * 0.1
        + Math.sin(x / 81 + fase * volta) * 0.035;
      const y = altura * (0.73 + onda + particula.desvio)
        + Math.sin(fase * volta + particula.fase) * 5;
      let deslocamentoX = 0;
      let deslocamentoY = 0;
      let influencia = 0;

      if (intensidadeCursor > 0.001) {
        const dx = x - cursorX;
        const dy = y - cursorY;
        const distanciaQuadrada = dx * dx + dy * dy;

        if (distanciaQuadrada < raioInteracao ** 2) {
          const distancia = Math.sqrt(distanciaQuadrada);
          influencia = (1 - distancia / raioInteracao) ** 2 * intensidadeCursor;
          const desvio = 46 * influencia / Math.max(distancia, 1);
          deslocamentoX = dx * desvio;
          deslocamentoY = dy * desvio;
        }
      }

      const raio = particula.raio * (1 + 0.55 * influencia);
      const brilho = particula.brilho * (0.78 + 0.22 * Math.sin(fase * volta + particula.fase));
      contexto.globalAlpha = Math.min(1, brilho + 0.72 * influencia);
      contexto.drawImage(luz, x + deslocamentoX - raio, y + deslocamentoY - raio, raio * 2, raio * 2);
    }
    contexto.globalAlpha = 1;
  }

  function animar(agora) {
    inicio ??= agora;
    const intervalo = Math.min(50, agora - (quadroAnterior ?? agora));
    quadroAnterior = agora;
    const intensidadeAlvo = cursorAtivo ? 1 : 0;
    intensidadeCursor += (intensidadeAlvo - intensidadeCursor) * (1 - Math.exp(-intervalo / 95));
    desenhar((agora - inicio) % ciclo);
    quadro = requestAnimationFrame(animar);
  }

  function atualizarMovimento() {
    cancelAnimationFrame(quadro);
    if (movimentoReduzido.matches) {
      cursorAtivo = false;
      intensidadeCursor = 0;
      desenhar(0);
    } else {
      quadro = requestAnimationFrame(animar);
    }
  }

  function redimensionar() {
    largura = canvas.clientWidth;
    altura = canvas.clientHeight;
    const densidade = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(largura * densidade);
    canvas.height = Math.round(altura * densidade);
    contexto.setTransform(densidade, 0, 0, densidade, 0, 0);
    atualizarMovimento();
  }

  cabecalho.addEventListener('pointermove', (evento) => {
    if (movimentoReduzido.matches || evento.pointerType !== 'mouse') return;

    const area = cabecalho.getBoundingClientRect();
    cursorX = evento.clientX - area.left;
    cursorY = evento.clientY - area.top;
    cursorAtivo = true;
  });

  cabecalho.addEventListener('pointerleave', () => {
    cursorAtivo = false;
  });

  movimentoReduzido.addEventListener('change', atualizarMovimento);
  new ResizeObserver(redimensionar).observe(canvas);
}
