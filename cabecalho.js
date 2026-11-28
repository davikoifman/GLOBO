const canvas = document.querySelector('.onda-de-dados');
const contexto = canvas.getContext('2d');

if (contexto) {
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
  const ciclo = 24000;
  const volta = Math.PI * 2;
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
      const raio = particula.raio;
      contexto.globalAlpha = particula.brilho * (0.78 + 0.22 * Math.sin(fase * volta + particula.fase));
      contexto.drawImage(luz, x - raio, y - raio, raio * 2, raio * 2);
    }
    contexto.globalAlpha = 1;
  }

  function animar(agora) {
    inicio ??= agora;
    desenhar((agora - inicio) % ciclo);
    quadro = requestAnimationFrame(animar);
  }

  function atualizarMovimento() {
    cancelAnimationFrame(quadro);
    if (movimentoReduzido.matches) desenhar(0);
    else quadro = requestAnimationFrame(animar);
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

  movimentoReduzido.addEventListener('change', atualizarMovimento);
  new ResizeObserver(redimensionar).observe(canvas);
}
