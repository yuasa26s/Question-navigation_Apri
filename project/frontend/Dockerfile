FROM node:20-slim

# 作業ディレクトリ
WORKDIR /app

# 依存関係（キャッシュ効かせる）（contextがfrontend内なので、パスにfrontend/は不要）
COPY package.json package-lock.json ./

# 依存関係を自動解決してインストール
RUN npm install

# アプリ本体をコピー
COPY . .

# ポート
EXPOSE 3000

# 起動コマンド(Next.js を外部公開にも対応)
CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0"]