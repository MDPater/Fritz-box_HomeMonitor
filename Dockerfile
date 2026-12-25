# Node.js base image
FROM node:22-alpine

# Application directory
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy application files
COPY src/ ./src/
COPY public/ ./public/

# Web server port
EXPOSE 3000

# Start application
CMD ["npm", "start"]
