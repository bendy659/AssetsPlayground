# Cloudflare Worker для коротких ссылок Assets Playground

Этот воркер хранит расшаренные сцены (иконка, баннер, платформа, тема, текст) в **Cloudflare KV** на **30 дней**.
Используется именно **KV** (а не R2), потому что бесплатный тариф KV **не требует привязки банковской карты** (до 25 MiB на одну запись, 100 000 чтений/день, 1 000 записей/день).

## Деплой за 2 минуты

1. Перейдите в папку воркера и установите зависимости:
   ```bash
   cd cloudflare-worker
   npm install
   ```

2. Войдите в аккаунт Cloudflare:
   ```bash
   npx wrangler login
   ```

3. Создайте KV-хранилище:
   ```bash
   npx wrangler kv namespace create SHARES
   ```
   В консоли появится `id` — вставьте его в `cloudflare-worker/wrangler.toml` вместо `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`.

4. Задеплойте воркер:
   ```bash
   npm run deploy
   ```
   Wrangler выведет URL вида:
   `https://assets-playground-share.<ваш-ник>.workers.dev`

## Подключение к сайту

### Вариант А — для GitHub Pages (автоматически для всех пользователей)
1. В репозитории на GitHub откройте **Settings → Secrets and variables → Actions → Variables**.
2. Создайте переменную **`VITE_SHARE_API_URL`** со значением URL вашего воркера (без `/` на конце).
3. Перезапустите деплой GitHub Pages (или сделайте push в `main`).

### Вариант Б — локально или без пересборки
- Можно создать файл `.env.local` в корне проекта:
  ```env
  VITE_SHARE_API_URL=https://assets-playground-share.<ваш-ник>.workers.dev
  ```
- Или просто нажать **«Поделиться» → «Настроить»** прямо на сайте и вставить URL воркера (он сохранится в `localStorage`).
