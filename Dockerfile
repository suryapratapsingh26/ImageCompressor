FROM node:18-bullseye-slim

# Install system dependencies for OpenCV and compilation
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    libopencv-dev \
    build-essential \
    pkg-config \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files and install Node.js dependencies  
COPY package*.json ./
RUN npm ci --only=production

# Copy application files
COPY frontend ./frontend
COPY backend ./backend
COPY server.js ./

# Compile the C++ image compressor
RUN cd backend && \
    g++ -std=c++11 compressor.cpp -o ../image_compressor \
    `pkg-config --cflags --libs opencv4` || \
    g++ -std=c++11 compressor.cpp -o ../image_compressor \
    `pkg-config --cflags --libs opencv`

# Create uploads directory
RUN mkdir -p uploads

# Set environment
ENV PORT=8080
EXPOSE 8080

# Start the server
CMD ["node", "server.js"]
