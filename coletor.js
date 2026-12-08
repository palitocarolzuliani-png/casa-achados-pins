// Home Find Br - coletor semanal. Roda numa pagina do Mercado Livre (lista.mercadolivre.com.br).
(async () => {
  const N = 70;
  const BUSCAS = {
    "luminaria decorativa": "Iluminação", "abajur": "Iluminação",
    "quadro decorativo sala": "Parede e Quadros", "espelho decorativo": "Parede e Quadros",
    "organizador de armario": "Organização", "cesto organizador": "Organização",
    "utensilios de cozinha": "Cozinha", "jogo de cama": "Quarto e Banho",
    "tapete sala": "Decoração", "vaso decorativo": "Decoração",
    "almofada decorativa": "Decoração", "kit banheiro": "Quarto e Banho",
  };
  if (location.host !== "lista.mercadolivre.com.br") {
    location.href = "https://lista.mercadolivre.com.br/decoracao#rodar-coletor";
    return;
  }
  const old = document.getElementById("hfb-box"); if (old) old.remove();
  const box = document.createElement("div");
  box.id = "hfb-box";
  box.style.cssText = "position:fixed;top:20px;right:20px;width:440px;max-height:90vh;overflow:auto;z-index:2147483647;background:#fff;border:3px solid #C2185B;border-radius:12px;padding:16px;font:14px Arial,sans-serif;color:#222;box-shadow:0 8px 30px rgba(0,0,0,.3)";
  box.innerHTML = "<b style='font-size:16px'>Home Find Br: coletor semanal</b><div id='hfb-st' style='margin:8px 0'>Buscando produtos...</div>";
  document.body.appendChild(box);
  const st = box.querySelector("#hfb-st");
  const limpa = (u) => { const p = new URL(u); return p.origin + p.pathname; };
  const grande = (img) => {
    if (!img) return "";
    const s = [img.getAttribute("data-src"), img.getAttribute("src"), img.getAttribute("srcset")].join(" ");
    const m = s.match(/(\d+-MLB\d+_\d+)/);
    return m ? `https://http2.mlstatic.com/D_NQ_NP_2X_${m[1]}-F.jpg` : "";
  };
  const abre = async (url) => {
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;left:-9999px;top:0;width:1200px;height:900px";
    f.src = url; document.body.appendChild(f);
    const t0 = Date.now(); let cards = [];
    while (Date.now() - t0 < 25000) {
      await new Promise((r) => setTimeout(r, 1000));
      try { cards = [...f.contentDocument.querySelectorAll("div.poly-card")]; } catch (e) { break; }
      if (cards.length >= 20) break;
    }
    return { f, cards };
  };
  const txt = (s) => (s || "").replace(/[\t\r\n]+/g, " ").trim();
  const sorteia = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const porBusca = Math.ceil(N / Object.keys(BUSCAS).length) + 6;
  let todos = []; const vistos = new Set();
  for (const [termo, cat] of Object.entries(BUSCAS)) {
    const pag = ["", "_Desde_49", "_Desde_97"][Math.floor(Math.random() * 3)];
    const url = "/" + encodeURIComponent(termo.replace(/ /g, "-")) + pag;
    try {
      const { f, cards } = await abre(url);
      const itens = [];
      cards.forEach((c) => {
        const a = c.querySelector("a.poly-component__title, h3 a");
        const h = a ? a.getAttribute("href") || "" : "";
        if (!a || h.includes("click1.") || !h.includes("MLB")) return;
        const u = limpa(h); if (vistos.has(u)) return; vistos.add(u);
        const img = c.querySelector("img");
        const pr = c.querySelector(".poly-price__current .andes-money-amount__fraction, .andes-money-amount__fraction");
        itens.push({ url: u, titulo: txt(a.textContent), imagem: grande(img), preco: pr ? txt(pr.textContent) : "", categoria: cat });
      });
      f.remove();
      todos.push(...sorteia(itens).slice(0, porBusca));
      st.textContent = `Buscando... ${termo}: ${itens.length} produtos`;
    } catch (e) { st.textContent = "Falhou: " + termo; }
    await new Promise((r) => setTimeout(r, 300 + Math.random() * 500));
  }
  todos = sorteia(todos.filter((x) => x.imagem)).slice(0, N);
  const LOTE = 30; // o gerador do ML aceita no maximo ~30 links por vez
  const partes = []; for (let i = 0; i < todos.length; i += LOTE) partes.push(todos.slice(i, i + LOTE));
  box.innerHTML = `<b style='font-size:16px'>Home Find Br: ${todos.length} produtos escolhidos</b>
    <p>Para cada parte: copie, cole no <a href='https://www.mercadolivre.com.br/afiliados/linkbuilder' target='_blank'>gerador de links</a>, clique em Gerar e depois em <i>Copiar todos</i> (links curtos). Cole o resultado na caixa ao lado.</p>
    ${partes.map((p, k) => `<div style='border-top:1px solid #eee;padding-top:6px;margin-top:6px'><b>Parte ${k + 1}</b> (${p.length} produtos)<br>
      <button data-k='${k}' class='hfb-copy' style='margin:4px 0;padding:6px 12px'>Copiar links da parte ${k + 1}</button>
      <textarea data-k='${k}' class='hfb-res' style='width:100%;height:60px' placeholder='Cole aqui os links curtos da parte ${k + 1}'></textarea></div>`).join("")}
    <button id='hfb-c2' style='margin:8px 0;padding:8px 14px;background:#C2185B;color:#fff;border:0;border-radius:6px'>Gerar linhas da planilha</button>
    <div id='hfb-st2' style='margin-top:8px'></div>
    <p style='color:#777;font-size:12px'>Não feche esta aba até terminar.</p>`;
  box.querySelectorAll(".hfb-copy").forEach((b) => b.onclick = async () => {
    await navigator.clipboard.writeText(partes[+b.dataset.k].map((x) => x.url).join("\n"));
    b.textContent = "Copiado!";
  });
  box.querySelector("#hfb-c2").onclick = async () => {
    const st2 = box.querySelector("#hfb-st2");
    const hoje = new Date().toISOString().slice(0, 10);
    const linhas = []; let recusados = 0;
    for (let k = 0; k < partes.length; k++) {
      const res = box.querySelector(`.hfb-res[data-k='${k}']`).value.split("\n").map((l) => l.trim()).filter((l) => l);
      if (res.length !== partes[k].length) { st2.innerHTML = `<b style='color:#C2185B'>Parte ${k + 1}: colou ${res.length} linhas, mas são ${partes[k].length} produtos. Use "Copiar todos" no gerador.</b>`; return; }
      partes[k].forEach((x, i) => {
        if (!res[i].startsWith("http")) { recusados++; return; } // ML recusou o produto
        linhas.push([x.url, x.titulo, x.imagem, x.preco, x.categoria, res[i], hoje].join("\t"));
      });
    }
    await navigator.clipboard.writeText(linhas.join("\n"));
    st2.innerHTML = `<b style='color:green'>Pronto! ${linhas.length} linhas copiadas${recusados ? ` (${recusados} recusados pelo ML)` : ""}.</b> Abra a planilha <i>Home Find Br - fila</i>, clique na primeira célula vazia da coluna A e cole (Ctrl+V).`;
  };
  window.__hfb = todos;
})();
