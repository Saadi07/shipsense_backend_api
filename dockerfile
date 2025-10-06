
FROM node:23-alpine3.20

WORKDIR /app

RUN mkdir envs

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 3011

CMD ["npm","run","prod"]
