FROM node:20-alpine

WORKDIR /app

COPY apps/api/package.json ./package.json
RUN npm install --omit=dev --package-lock=false

COPY apps/api/dist ./dist

RUN mkdir -p /app/uploads

EXPOSE 5000

CMD ["node", "dist/index.js"]
