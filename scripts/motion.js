// Efeitos de movimento do portfólio. Sem dependências.
// Tudo é opcional: sem JavaScript ou com "reduzir movimento", o conteúdo aparece normal.

document.documentElement.classList.add('motion-ok');

const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const temMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1. Cabeçalho ganha fundo ao rolar
const cabecalho = document.querySelector('.header');
const atualizarCabecalho = () => cabecalho.classList.toggle('is-scrolled', window.scrollY > 8);
atualizarCabecalho();
window.addEventListener('scroll', atualizarCabecalho, { passive: true });

// 2. Pílula do menu que desliza até o link ativo ou sob o mouse
const menu = document.querySelector('.main-nav');
const linksMenu = [...menu.querySelectorAll('a')];
const pilula = document.createElement('span');
pilula.className = 'nav-indicator';
pilula.setAttribute('aria-hidden', 'true');
menu.prepend(pilula);
let linkAtivo = null;

const moverPilula = (link) => {
  if (!link) { pilula.style.opacity = '0'; return; }
  pilula.style.opacity = '1';
  pilula.style.width = `${link.offsetWidth}px`;
  pilula.style.transform = `translateX(${link.offsetLeft}px)`;
};
linksMenu.forEach((link) => {
  link.addEventListener('mouseenter', () => moverPilula(link));
  link.addEventListener('focus', () => moverPilula(link));
});
menu.addEventListener('mouseleave', () => moverPilula(linkAtivo));
window.addEventListener('resize', () => moverPilula(linkAtivo));

const secoes = linksMenu.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
const observadorSecoes = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (!entrada.isIntersecting) return;
    linkAtivo = linksMenu.find((link) => link.getAttribute('href') === `#${entrada.target.id}`) || null;
    linksMenu.forEach((link) => link.classList.toggle('is-active', link === linkAtivo));
    if (!menu.matches(':hover')) moverPilula(linkAtivo);
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach((secao) => observadorSecoes.observe(secao));
const hero = document.querySelector('.hero');
new IntersectionObserver(([entrada]) => {
  if (entrada.isIntersecting) {
    linkAtivo = null;
    linksMenu.forEach((link) => link.classList.remove('is-active'));
    if (!menu.matches(':hover')) moverPilula(null);
  }
}, { threshold: 0.4 }).observe(hero);

if (!reduzirMovimento) {
  // 3. Nome aparece palavra por palavra, saindo do desfoque
  const titulo = document.querySelector('.hero h1');
  let indice = 0;
  [...titulo.childNodes].forEach((no) => {
    if (no.nodeType !== Node.TEXT_NODE) {
      no.classList.add('blur-word');
      no.style.setProperty('--i', indice++);
      return;
    }
    const fragmento = document.createDocumentFragment();
    no.textContent.split(/(\s+)/).forEach((parte) => {
      if (!parte) return;
      if (/^\s+$/.test(parte)) { fragmento.append(parte); return; }
      const palavra = document.createElement('span');
      palavra.className = 'blur-word';
      palavra.style.setProperty('--i', indice++);
      palavra.textContent = parte;
      fragmento.append(palavra);
    });
    no.replaceWith(fragmento);
  });

  // 4. Conteúdo surge suavemente ao rolar a página
  const itens = document.querySelectorAll('[data-reveal]');
  const observadorRevelar = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('is-visible');
      observadorRevelar.unobserve(entrada.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  itens.forEach((item) => observadorRevelar.observe(item));
  document.querySelectorAll('.skill-list li').forEach((item, i) => item.style.setProperty('--i', i));

  // 5. Luz dourada que segue o mouse nos cards
  if (temMouse) {
    document.querySelectorAll('.spotlight').forEach((card) => {
      card.addEventListener('pointermove', (evento) => {
        const caixa = card.getBoundingClientRect();
        card.style.setProperty('--x', `${evento.clientX - caixa.left}px`);
        card.style.setProperty('--y', `${evento.clientY - caixa.top}px`);
      });
    });
  }
}

if (!reduzirMovimento) {
  // 6. Linha do tempo da experiência se desenha conforme a rolagem
  const linhaDoTempo = document.querySelector('.timeline');
  if (linhaDoTempo) {
    const atualizarLinha = () => {
      const caixa = linhaDoTempo.getBoundingClientRect();
      const meioDaTela = window.innerHeight * 0.6;
      const progresso = Math.min(1, Math.max(0, (meioDaTela - caixa.top) / caixa.height));
      linhaDoTempo.style.setProperty('--progress', progresso.toFixed(3));
    };
    atualizarLinha();
    window.addEventListener('scroll', atualizarLinha, { passive: true });
    window.addEventListener('resize', atualizarLinha);
  }

  // 7. Números contam até o valor quando aparecem
  const numeros = document.querySelectorAll('[data-count]');
  const observadorNumeros = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      observadorNumeros.unobserve(entrada.target);
      const alvo = Number(entrada.target.dataset.count);
      const inicio = performance.now();
      const duracao = 1400;
      const passo = (agora) => {
        const t = Math.min(1, (agora - inicio) / duracao);
        const suave = 1 - Math.pow(1 - t, 3);
        entrada.target.textContent = Math.round(alvo * suave);
        if (t < 1) requestAnimationFrame(passo);
      };
      entrada.target.textContent = '0';
      requestAnimationFrame(passo);
    });
  }, { threshold: 0.6 });
  numeros.forEach((numero) => observadorNumeros.observe(numero));
}
