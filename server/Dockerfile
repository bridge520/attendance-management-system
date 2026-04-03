FROM node:20-alpine

WORKDIR /app

# Install dependencies placeholder
# We will run npm init later
COPY package*.json ./
RUN npm install || true

COPY . .

EXPOSE 3001

CMD ["npm", "run", "dev"]
