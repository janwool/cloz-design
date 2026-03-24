# API 服务 Dockerfile

# 开发/构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 安装依赖
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN yarn install --frozen-lockfile

# 复制源代码
COPY . .

# 构建应用
RUN yarn build

# 生产阶段
FROM node:20-alpine AS production

WORKDIR /app

# 复制构建产物和依赖
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

# 暴露端口
EXPOSE 5000

# 启动应用
CMD ["node", "dist/index.js"]
