FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy source code
COPY . .

# Expose ports
EXPOSE 5000 9000

# Start the application
CMD ["npm", "start"]
