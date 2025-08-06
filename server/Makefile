.PHONY: build run test clean docker-build docker-run docker-stop

# Build the application
build:
	go build -o bin/puskesmas ./cmd/server

# Run the application
run:
	go run ./cmd/server/main.go

# Run tests
test:
	go test ./...

# Clean build artifacts
clean:
	rm -rf bin/
	go clean

# Install dependencies
deps:
	go mod tidy
	go mod download

# Run with hot reload (requires air)
dev:
	air

# Docker commands
docker-build:
	docker-compose build

docker-run:
	docker-compose up -d

docker-stop:
	docker-compose down

docker-logs:
	docker-compose logs -f

# Database commands
db-migrate:
	go run ./cmd/server/main.go migrate

# Lint and format
lint:
	golangci-lint run

format:
	go fmt ./...

# Generate swagger docs (if using swag)
swagger:
	swag init -g cmd/server/main.go 