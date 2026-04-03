FROM node:20-alpine

WORKDIR /app

# Install dependencies placeholder
COPY package*.json ./
RUN npm install || true

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
