const campo = document.getElementById("campo");

function criarJogador(x, y, numero, adversario = false) {
  const jogador = document.createElement("div");

  jogador.className = "jogador" +
    (adversario ? " adversario" : "");

  jogador.textContent = numero;
  jogador.style.left = x + "%";
  jogador.style.top = y + "%";

  campo.appendChild(jogador);

  jogador.addEventListener("pointerdown", e => {
    jogador.setPointerCapture(e.pointerId);
    jogador.style.zIndex = 5;
  });

  jogador.addEventListener("pointermove", e => {
    if (!jogador.hasPointerCapture(e.pointerId)) return;

    const r = campo.getBoundingClientRect();
    const margem = jogador.offsetWidth / 2;

    const x = Math.max(margem,
      Math.min(r.width - margem, e.clientX - r.left));

    const y = Math.max(margem,
      Math.min(r.height - margem, e.clientY - r.top));

    jogador.style.left = x / r.width * 100 + "%";
    jogador.style.top = y / r.height * 100 + "%";
  });

  jogador.addEventListener("lostpointercapture", () => {
    jogador.style.zIndex = "";
  });
}

function criarTime(formacao, adversario = false) {
  function posicionar(x, y, numero) {
    criarJogador(
      adversario ? 100 - x : x,
      y,
      numero,
      adversario
    );
  }

  const linhas = formacao.split("-").map(Number);
  const defensores = linhas[0];

  // Goleiro fixo
  posicionar(7, 50, 1);

  // Posições fixas da zaga
  const zaga = defensores === 3
    ? [[18, 23], [18, 50], [18, 77]]
    : [[25, 18], [18, 36], [18, 63], [22, 81]];

  let numero = 2;

  zaga.forEach(([x, y]) => {
    posicionar(x, y, numero++);
  });

  // Meio-campo e ataque
  const demaisLinhas = linhas.slice(1);

  demaisLinhas.forEach((quantidade, i) => {
    const x = 30 + (i + 1) * 18 / demaisLinhas.length;

    for (let j = 0; j < quantidade; j++) {
      const y = (j + 1) * 100 / (quantidade + 1);
      posicionar(x, y, numero++);
    }
  });
}


function montar() {
  campo.querySelectorAll(".jogador").forEach(j => j.remove());
  criarTime(document.getElementById("formacao").value);
}

function adicionarAdversarios() {
  const existentes = campo.querySelectorAll(".adversario");

  if (existentes.length) {
    existentes.forEach(j => j.remove());
  } else {
    criarTime("4-4-2", true);
  }
}

function reiniciar() {
  document.getElementById("formacao").value = "4-3-3";
  montar();
}

montar();
document.getElementById("corMandante")
  .addEventListener("input", function () {
    document.documentElement.style.setProperty(
      "--cor-mandante", this.value
    );
  });

document.getElementById("corVisitante")
  .addEventListener("input", function () {
    document.documentElement.style.setProperty(
      "--cor-visitante", this.value
    );
  });function adicionarBola() {
  if (campo.querySelector(".bola")) return;

  const bola = document.createElement("div");
  bola.className = "bola";
  bola.textContent = "⚽";
  bola.style.left = "50%";
  bola.style.top = "50%";

  campo.appendChild(bola);

  bola.addEventListener("pointerdown", e => {
    bola.setPointerCapture(e.pointerId);
  });

  bola.addEventListener("pointermove", e => {
    if (!bola.hasPointerCapture(e.pointerId)) return;

    const r = campo.getBoundingClientRect();
    const margem = bola.offsetWidth / 2;

    const x = Math.max(margem,
      Math.min(r.width - margem, e.clientX - r.left));

    const y = Math.max(margem,
      Math.min(r.height - margem, e.clientY - r.top));

    bola.style.left = x / r.width * 100 + "%";
    bola.style.top = y / r.height * 100 + "%";
  });
}
let editandoNumeros = false;

function alternarEdicao() {
  editandoNumeros = !editandoNumeros;

  document.getElementById("editarNumero").textContent =
    editandoNumeros ? "✅ Terminar edição" : "✏️ Editar números";
}

campo.addEventListener("click", function (e) {
  const jogador = e.target.closest(".jogador");

  if (!editandoNumeros || !jogador) return;

  const numero = prompt(
    "Digite o novo número do jogador (1 a 99):",
    jogador.textContent
  );

  if (numero === null) return;

  const valor = Number(numero);

  if (!Number.isInteger(valor) || valor < 1 || valor > 99) {
    alert("Digite um número de 1 a 99.");
    return;
  }

  jogador.textContent = valor;
});
const nsSvg = "http://www.w3.org/2000/svg";
const camadaSetas = document.createElementNS(nsSvg, "svg");

camadaSetas.classList.add("camada-setas");
camadaSetas.setAttribute("viewBox", "0 0 100 100");
camadaSetas.setAttribute("preserveAspectRatio", "none");

camadaSetas.innerHTML = `
  <defs>
    <marker id="pontaSeta"
      markerWidth="5" markerHeight="5"
      refX="4" refY="2.5" orient="auto">
      <path d="M0 0 L5 2.5 L0 5 Z" fill="#ffdc36"/>
    </marker>
  </defs>
`;

campo.appendChild(camadaSetas);

let desenhandoSeta = false;
let inicioSeta = null;

function modoSeta() {
  desenhandoSeta = !desenhandoSeta;
  inicioSeta = null;

  campo.classList.toggle("desenhando", desenhandoSeta);

  const botao = document.getElementById("btnSeta");
  botao.classList.toggle("ativo", desenhandoSeta);
  botao.textContent = desenhandoSeta
    ? "Terminar setas"
    : "➜ Colocar seta";
}

campo.addEventListener("click", function (e) {
  if (!desenhandoSeta) return;

  const r = campo.getBoundingClientRect();

  const x = (e.clientX - r.left) / r.width * 100;
  const y = (e.clientY - r.top) / r.height * 100;

  if (!inicioSeta) {
    inicioSeta = { x, y };
    return;
  }

  const seta = document.createElementNS(nsSvg, "line");

  seta.setAttribute("x1", inicioSeta.x);
  seta.setAttribute("y1", inicioSeta.y);
  seta.setAttribute("x2", x);
  seta.setAttribute("y2", y);
  seta.setAttribute("stroke", "#ffdc36");
  seta.setAttribute("stroke-width", ".8");
  seta.setAttribute("stroke-linecap", "round");
  seta.setAttribute("marker-end", "url(#pontaSeta)");

  camadaSetas.appendChild(seta);
  inicioSeta = null;
});

function limparSetas() {
  camadaSetas.querySelectorAll("line")
    .forEach(seta => seta.remove());

  inicioSeta = null;
}
document.getElementById("secundariaMandante")
  .addEventListener("input", e => {
    document.documentElement.style.setProperty(
      "--sec-mandante", e.target.value
    );
  });

document.getElementById("secundariaVisitante")
  .addEventListener("input", e => {
    document.documentElement.style.setProperty(
      "--sec-visitante", e.target.value
    );
  });
  [
  ["corMandante", "--cor-mandante"],
  ["corVisitante", "--cor-visitante"],
  ["secundariaMandante", "--sec-mandante"],
  ["secundariaVisitante", "--sec-visitante"]
].forEach(([id, variavel]) => {
  const seletor = document.getElementById(id);

  if (!seletor) return;

  function atualizarCor() {
    document.documentElement.style.setProperty(
      variavel, seletor.value
    );
  }

  seletor.addEventListener("input", atualizarCor);
  atualizarCor();
});
