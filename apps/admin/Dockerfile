# Admin 管理后台 Dockerfile

# 开发/构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 安装依赖
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN yarn install --frozen-lockfile

# 复制源代码
COPY . .

# 生产阶段
FROM builder AS production-build
RUN yarn build

FROM nginx:alpine AS production

# 复制构建产物到 nginx
COPY --from=production-build /app/dist /usr/share/nginx/html

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 启动 nginx
CMD ["nginx", "-g", "daemon off;"]
