# Multi-stage build for C++ Tic-Tac-Toe Server
FROM gcc:13 AS builder

WORKDIR /app

# Copy source files
COPY cpp/server.cpp ./

# Compile the server (Linux version - no winsock)
RUN g++ -o server server.cpp -static-libgcc -static-libstdc++

# Runtime stage
FROM debian:bookworm-slim

WORKDIR /app

# Copy compiled binary
COPY --from=builder /app/server ./

# Copy web files
COPY web/ ./web/

# Expose port
EXPOSE 8080

# Run server
CMD ["./server"]
