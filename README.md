# .

## 線上網址

https://jgmw9625.github.io/store-admin/

電商前台（Vite + Vue 3 + TypeScript），技術棧：Element Plus、Tailwind CSS、Pug、Pinia、Vue Router。

## 開發

```sh
pnpm install
pnpm dev        # http://localhost:5173/shop/
pnpm build      # 型別檢查 + 打包
pnpm lint-fix
```

## 部署

推送到 `main` 後，GitHub Actions 會部署到 GitHub Pages（base path 為 `/store-admin/`，定義在 `vite.config.ts`）。
