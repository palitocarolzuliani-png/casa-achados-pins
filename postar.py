"""Home Find Br - publica 1 pin por execucao no Pinterest.

Le a fila (Google Sheets publicado como CSV), pega o proximo produto que
ainda nao foi postado e cria o pin na pasta da categoria.
Roda no GitHub Actions; os segredos vem de variaveis de ambiente.
"""
import base64
import csv
import io
import os
import random
import sys
from datetime import datetime, timezone

import requests

API = "https://api.pinterest.com/v5"
SHEET_CSV_URL = os.environ.get("SHEET_CSV_URL", "")
CLIENT_ID = os.environ.get("PINTEREST_APP_ID", "")
CLIENT_SECRET = os.environ.get("PINTEREST_APP_SECRET", "")
REFRESH_TOKEN = os.environ.get("PINTEREST_REFRESH_TOKEN", "")
LOG_FILE = "postados.csv"
DRY_RUN = os.environ.get("DRY_RUN") == "1"

HASHTAGS = {
    "Iluminação": "#luminaria #iluminacao #decoracao #casadecorada",
    "Parede e Quadros": "#quadrosdecorativos #decoracaodeparede #decor #casadecorada",
    "Organização": "#organizacao #casaorganizada #organizacaodecasa #achadinhos",
    "Cozinha": "#cozinha #cozinhadecorada #utensiliosdecozinha #achadinhos",
    "Quarto e Banho": "#quarto #camamesaebanho #decoracaodequarto #banheirodecorado",
    "Decoração": "#decoracao #casadecorada #decor #achadinhos",
}


def get_access_token():
    auth = base64.b64encode(f"{CLIENT_ID}:{CLIENT_SECRET}".encode()).decode()
    r = requests.post(
        f"{API}/oauth/token",
        headers={"Authorization": f"Basic {auth}"},
        data={"grant_type": "refresh_token", "refresh_token": REFRESH_TOKEN},
        timeout=30,
    )
    r.raise_for_status()
    return r.json()["access_token"]


def load_queue():
    r = requests.get(SHEET_CSV_URL, timeout=30)
    r.raise_for_status()
    r.encoding = "utf-8"
    rows = list(csv.DictReader(io.StringIO(r.text)))
    return [x for x in rows if x.get("link_afiliado", "").strip().startswith("http")]


def load_posted():
    if not os.path.exists(LOG_FILE):
        return set()
    with open(LOG_FILE, encoding="utf-8") as f:
        return {row["url"] for row in csv.DictReader(f)}


def log_posted(item, pin_id):
    new = not os.path.exists(LOG_FILE)
    with open(LOG_FILE, "a", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        if new:
            w.writerow(["data", "url", "titulo", "categoria", "pin_id"])
        w.writerow([datetime.now(timezone.utc).isoformat(timespec="seconds"),
                    item["url"], item["titulo"], item["categoria"], pin_id])


def get_board_id(token, name):
    h = {"Authorization": f"Bearer {token}"}
    bookmark = None
    while True:
        params = {"page_size": 100}
        if bookmark:
            params["bookmark"] = bookmark
        r = requests.get(f"{API}/boards", headers=h, params=params, timeout=30)
        r.raise_for_status()
        data = r.json()
        for b in data.get("items", []):
            if b["name"].strip().lower() == name.lower():
                return b["id"]
        bookmark = data.get("bookmark")
        if not bookmark:
            break
    r = requests.post(f"{API}/boards", headers=h, timeout=30, json={
        "name": name,
        "description": f"Achados de {name.lower()} para deixar a casa mais bonita. Links do Mercado Livre.",
        "privacy": "PUBLIC",
    })
    r.raise_for_status()
    return r.json()["id"]


def build_pin(item):
    titulo = item["titulo"].strip()
    preco = item.get("preco", "").strip()
    categoria = item.get("categoria", "Decoração").strip() or "Decoração"
    abertura = random.choice([
        "Achadinho para a sua casa:",
        "Olha que lindo para decorar:",
        "Ideia de decoração que cabe no bolso:",
        "Achado do dia no Mercado Livre:",
    ])
    desc = f"{abertura} {titulo}."
    if preco:
        desc += f" A partir de R$ {preco} (preço pode mudar)."
    desc += " Toque no pin para ver no Mercado Livre."
    desc += f" {HASHTAGS.get(categoria, HASHTAGS['Decoração'])}"
    desc += " | Link de afiliado: posso receber comissão pelas compras."
    return {
        "title": titulo[:100],
        "description": desc[:800],
        "alt_text": titulo[:500],
        "link": item["link_afiliado"].strip(),
        "media_source": {"source_type": "image_url", "url": item["imagem"].strip()},
    }, categoria


def main():
    if not (CLIENT_ID and CLIENT_SECRET and REFRESH_TOKEN) and not DRY_RUN:
        print("Chaves do Pinterest ainda nao configuradas. Nada a fazer por enquanto.")
        return 0
    queue = load_queue()
    posted = load_posted()
    pending = [x for x in queue if x["url"] not in posted]
    print(f"Fila: {len(queue)} com link | pendentes: {len(pending)}")
    if not pending:
        print("Nada para postar. Rode o lote semanal no Colab.")
        return 0
    item = pending[0]
    pin, categoria = build_pin(item)
    if DRY_RUN:
        print("DRY_RUN, pin que seria criado:", pin, "pasta:", categoria)
        return 0
    token = get_access_token()
    pin["board_id"] = get_board_id(token, categoria)
    r = requests.post(f"{API}/pins", headers={"Authorization": f"Bearer {token}"},
                      json=pin, timeout=60)
    if r.status_code >= 300:
        print("Erro do Pinterest:", r.status_code, r.text)
        return 1
    pin_id = r.json()["id"]
    log_posted(item, pin_id)
    print(f"Pin criado: {pin_id} | {item['titulo']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
