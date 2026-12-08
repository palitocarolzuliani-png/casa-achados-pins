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
  const porBusca = Math.ceil(N / Object.keys(BUSCAS).length) + 1;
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
  const hoje = new Date().toISOString().slice(0, 10);
  box.innerHTML = `<b style='font-size:16px'>Home Find Br: ${todos.length} produtos escolhidos</b>
    <p><b>1.</b> Copie e cole no <a href='https://www.mercadolivre.com.br/afiliados/linkbuilder' target='_blank'>gerador de links</a>, clique em Gerar e depois em <i>Copiar todos</i> (links curtos):</p>
    <textarea id='hfb-urls' style='width:100%;height:90px' readonly></textarea>
    <button id='hfb-c1' style='margin:4px 0;padding:6px 12px'>Copiar links dos produtos</button>
    <p><b>2.</b> Cole aqui os links curtos que o gerador devolveu:</p>
    <textarea id='hfb-links' style='width:100%;height:90px' placeholder='https://meli.la/...'></textarea>
    <button id='hfb-c2' style='margin:4px 0;padding:6px 12px;background:#C2185B;color:#fff;border:0;border-radius:6px'>Gerar linhas da planilha</button>
    <div id='hfb-st2' style='margin-top:8px'></div>
    <p style='color:#777;font-size:12px'>Não feche esta aba até terminar.</p>`;
  box.querySelector("#hfb-urls").value = todos.map((x) => x.url).join("\n");
  box.querySelector("#hfb-c1").onclick = async () => { await navigator.clipboard.writeText(box.querySelector("#hfb-urls").value); box.querySelector("#hfb-c1").textContent = "Copiado!"; };
  box.querySelector("#hfb-c2").onclick = async () => {
    const links = box.querySelector("#hfb-links").value.split(/\s+/).filter((l) => l.startsWith("http"));
    const st2 = box.querySelector("#hfb-st2");
    if (links.length !== todos.length) { st2.innerHTML = `<b style='color:#C2185B'>Colou ${links.length} links, mas são ${todos.length} produtos. Confira se copiou todos.</b>`; return; }
    const tsv = todos.map((x, i) => [x.url, x.titulo, x.imagem, x.preco, x.categoria, links[i], hoje].join("\t")).join("\n");
    await navigator.clipboard.writeText(tsv);
    st2.innerHTML = "<b style='color:green'>Pronto! Copiado.</b> Agora abra a planilha <i>Home Find Br - fila</i>, clique na primeira célula vazia da coluna A e cole (Ctrl+V).";
  };
  window.__hfb = todos;
})();
