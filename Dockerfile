# ① ベースとなるイメージ（Node.js 入りの軽量 Linux）
FROM node:22-alpine

# ② コンテナの中の作業フォルダ
WORKDIR /app

# ③ 先に package.json だけコピーして依存パッケージをインストール
#    （ソースを変えても npm install をやり直さずに済む＝ビルドが速い）
COPY package.json package-lock.json ./
RUN npm ci

# ④ 残りのソースコードをコピー
COPY . .

# ⑤ 開発サーバーのポート
EXPOSE 5173

# ⑥ コンテナ起動時に実行するコマンド
CMD ["npm", "run", "dev"]
