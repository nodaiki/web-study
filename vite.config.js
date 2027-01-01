import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite の設定ファイル
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()], // React(JSX) を使えるようにするプラグイン
  server: {
    host: true, // コンテナの外（あなたのPC）からアクセスできるようにする
    port: 5173,
    // 提出 API は `npx wrangler@4 dev`（8787番）に中継する
    proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: false } }, // 送信元の確認が通るように Host は変えない
    watch: {
      // Docker では通常のファイル監視が届かないことがあるので、定期チェックに切り替える
      usePolling: process.env.WATCH_POLLING === 'true',
      interval: 300,
    },
  },
})
