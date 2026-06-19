# frontend/Dockerfile (production)
FROM node:22 AS builder
WORKDIR /app

ARG VITE_BACKEND_API_URL
ENV VITE_BACKEND_API_URL=$VITE_BACKEND_API_URL

# Copy .npmrc before install so the @dhx scoped registry is used for the
# DHTMLX trial packages (otherwise npm hits the default registry and 404s).
COPY package*.json .npmrc ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.25-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK CMD wget -qO- http://localhost || exit 1