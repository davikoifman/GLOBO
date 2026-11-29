const canvas = document.querySelector('.onda-de-dados');
const contexto = canvas.getContext('2d');
const cabecalho = canvas.parentElement;

if (contexto) {
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
  const ciclo = 21000;
  const volta = Math.PI * 2;
  const raioInteracao = 155;
  const particulas = Array.from({ length: 1300 }, (_, indice) => ({
    x: Math.random(),
    desvioCursor: 0,
    desvio: (Math.random() - Math.random()) * (indice % 3 === 0 ? 0.48 : 0.16),
    raio: indice % 5 === 0 ? 2 + Math.random() * 4 : 0.7 + Math.random() * 1.7,
    brilho: 0.46 + Math.random() * 0.49,
    fase: Math.random() * volta,
    velocidade: indice % 5 === 0 ? 2 : 1,
  }));

  const luz = document.createElement('canvas');
  luz.width = luz.height = 48;
  const pincel = luz.getContext('2d');
  const halo = pincel.createRadialGradient(24, 24, 0, 24, 24, 24);
  halo.addColorStop(0, '#f2fdff');
  halo.addColorStop(0.24, '#89eaff');
  halo.addColorStop(0.52, '#42b9ffc4');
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
  let alvoX = 0;
  let alvoY = 0;
  let cursorAtivo = false;
  let intensidadeCursor = 0;

  function desenhar(tempo, intervalo = 0) {
    const fase = tempo / ciclo;
    contexto.clearRect(0, 0, largura, altura);
    const quantidade = Math.min(particulas.length, Math.round(500 + largura * 0.58));

    for (let indice = 0; indice < quantidade; indice++) {
      const particula = particulas[indice];
      const x = particula.x * (largura + 32) - 16;
      const onda = Math.sin(x / 165 - fase * volta) * 0.1
        + Math.sin(x / 81 + fase * volta) * 0.035;
      const y = altura * (0.73 + onda + particula.desvio + particula.desvioCursor)
        + Math.sin(fase * volta + particula.fase) * 5;
      let passo = particula.velocidade * intervalo / ciclo;
      let influencia = 0;

      if (intensidadeCursor > 0.001) {
        const dx = x - cursorX;
        const dy = y - cursorY;
        const distanciaQuadrada = dx * dx + dy * dy;

        if (distanciaQuadrada < raioInteracao ** 2) {
          const distancia = Math.sqrt(distanciaQuadrada);
          influencia = (1 - distancia / raioInteracao) ** 2 * intensidadeCursor;
          const influenciaDirecional = influencia / Math.max(distancia, 12);
          passo *= 1 + 0.4 * dx * influenciaDirecional;

          const desvio = particula.desvioCursor + 0.075 * dy * influenciaDirecional * intervalo / altura;
          particula.desvioCursor = Math.max(-0.1, Math.min(0.1, desvio));
        }
      }

      const raio = particula.raio * (1 + 0.24 * influencia);
      const brilho = particula.brilho * (0.85 + 0.15 * Math.sin(fase * volta + particula.fase));
      contexto.globalAlpha = Math.min(1, brilho + 0.58 * influencia);
      contexto.drawImage(luz, x - raio, y - raio, raio * 2, raio * 2);

      particula.x += passo;
      if (particula.x >= 1) {
        particula.x %= 1;
        particula.desvioCursor = 0;
      }
    }
    contexto.globalAlpha = 1;
  }

  function animar(agora) {
    inicio ??= agora;
    const intervalo = Math.min(50, agora - (quadroAnterior ?? agora));
    quadroAnterior = agora;
    const resposta = 1 - Math.exp(-intervalo / 42);
    cursorX += (alvoX - cursorX) * resposta;
    cursorY += (alvoY - cursorY) * resposta;
    const intensidadeAlvo = cursorAtivo ? 1 : 0;
    intensidadeCursor += (intensidadeAlvo - intensidadeCursor) * (1 - Math.exp(-intervalo / 75));
    desenhar((agora - inicio) % ciclo, intervalo);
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
    alvoX = evento.clientX - area.left;
    alvoY = evento.clientY - area.top;
    if (intensidadeCursor < 0.01) {
      cursorX = alvoX;
      cursorY = alvoY;
    }
    cursorAtivo = true;
  });

  cabecalho.addEventListener('pointerleave', () => {
    cursorAtivo = false;
  });

  movimentoReduzido.addEventListener('change', atualizarMovimento);
  new ResizeObserver(redimensionar).observe(canvas);
}
