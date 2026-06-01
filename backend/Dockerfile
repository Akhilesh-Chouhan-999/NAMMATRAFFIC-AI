FROM node:18-slim

WORKDIR /app

# Copy package descriptors first to leverage Docker layer caching
COPY package*.json ./
RUN npm ci --only=production

# Copy source code files
COPY . .

EXPOSE 5000

ENV NODE_ENV=production

CMD ["node", "server.js"]
