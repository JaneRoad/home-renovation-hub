# syntax=docker/dockerfile:1
# home-renovation-hub 家庭装修协同站：构建一次，运行时只需要 dist/ 和通用示例 SVG，不带 node_modules
# 镜像里不包含任何真实照片、视频或房屋信息；这些都在运行时挂载的 /data（DATA_DIR）里

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    DATA_DIR=/data
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/dist ./dist
# 只复制通用示例 SVG 占位图（首次启动、DATA_DIR 为空时登记为示例资料）
COPY --from=build /app/seed-assets/*.svg ./seed-assets/
COPY --from=build /app/scripts/sync-from-hub.mjs /app/scripts/get-gdrive-token.mjs /app/scripts/import-media.mjs ./scripts/
RUN mkdir -p /data && chown -R node:node /data
USER node
EXPOSE 3000
VOLUME ["/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/server/index.mjs"]
