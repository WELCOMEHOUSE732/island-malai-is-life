FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json server.js index.html README.md ./
COPY src ./src
COPY assets ./assets
EXPOSE 4173
CMD ["node", "server.js"]