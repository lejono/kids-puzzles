FROM node:20-slim
WORKDIR /app
COPY server.js index.html ./
COPY css/ css/
COPY js/ js/
EXPOSE 3000
CMD ["node", "server.js"]
