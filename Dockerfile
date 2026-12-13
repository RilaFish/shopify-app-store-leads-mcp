FROM node:22-alpine

WORKDIR /app

COPY package.json LICENSE README.md ./
COPY bin ./bin

ENV NODE_ENV=production

CMD ["node", "bin/cli.mjs", "--mcp"]
