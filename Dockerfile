FROM node:22.23.2-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production PORT=8080

COPY package.json ./
RUN npm install --omit=dev --no-package-lock

COPY index.js overridable-replacements.js server.js ./

EXPOSE 8080
CMD ["npm", "start"]
