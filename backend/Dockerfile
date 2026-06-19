FROM node:22-alpine


WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

RUN apk add --no-cache bash curl postgresql-client


COPY . .


COPY entrypoint.sh /entrypoint.sh

RUN ls -l /entrypoint.sh
RUN chmod +x /entrypoint.sh

EXPOSE 3001

ENTRYPOINT ["/bin/bash", "/entrypoint.sh"]
