# Home Find Br

Robô que publica achados de casa e decoração do Mercado Livre no Pinterest, com link de afiliado.

- Política de privacidade: [privacidade](privacidade)
- `lote_semanal.ipynb`: roda no Google Colab 1x por semana, escolhe ~70 produtos e salva na planilha "Home Find Br - fila".
- `postar.py` + `.github/workflows/postar.yml`: o GitHub Actions posta 1 pin por vez, 10 vezes por dia (9h às 22h).
- `postados.csv`: registro do que já foi publicado (o robô atualiza sozinho).

## Configuração (uma vez)
1. Planilha: depois de rodar o Colab pela 1ª vez, abra a planilha > Arquivo > Compartilhar > Publicar na Web > Página1 > CSV > Publicar. Copie o link.
2. No GitHub: Settings > Secrets and variables > Actions
   - Variável `SHEET_CSV_URL` = link CSV da planilha
   - Segredos `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET`, `PINTEREST_REFRESH_TOKEN` (obtidos depois da aprovação do app no Pinterest)
