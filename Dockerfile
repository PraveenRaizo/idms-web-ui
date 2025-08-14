# Build Stage 

FROM node:18-alpine AS builder 

WORKDIR /app 

# Copy package.json and package-lock.json 

COPY package.json ./ 

# Install dependencies using npm ci (This ensures a clean, deterministic install) 

RUN npm i --legacy-peer-deps 

RUN npm install next --legacy-peer-deps 

# Copy the rest of the application code 

COPY . . 

# Build the Next.js application 

RUN npx next build 



# Final Stage 

FROM node:18-alpine 

WORKDIR /app 

# Copy the build files from the builder stage 

COPY --from=builder /app /app 

# Expose the application port (Next.js defaults to port 3000) 

EXPOSE 3000 

# Use CMD to start the application at runtime 

CMD ["npx","next", "start"] 


