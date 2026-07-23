# Build do SPA (Vite) e serve estático com nginx na porta 8080 (Cloud Run).
# As variáveis VITE_* são de BUILD (o Vite as injeta no bundle). Elas vêm do
# arquivo .env.production (valores públicos: URL + anon/publishable key). NÃO
# definir ENV VITE_* aqui: uma env real (mesmo vazia) sobrescreveria o .env.production.
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
