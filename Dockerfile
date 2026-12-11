# Use Playwright base image
FROM mcr.microsoft.com/playwright:v1.65.2-noble

# Set working directory
WORKDIR /app

# Copy package.json and playwright.config.ts
COPY package*.json ./
COPY playwright.config.ts ./

# Install dependencies
RUN npm ci

# Copy other project files
COPY . .

# Default command to run Playwright UI tests
CMD ["npm", "run", "test:ui"]