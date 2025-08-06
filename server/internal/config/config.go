package config

import (
	"os"
)

type Config struct {
	Environment string
	DatabaseURL string
	JWTSecret   string
	Port        string
	AllowedOrigins []string
}

func New() *Config {
	allowedOrigins := []string{
		"http://localhost:3000",  // React dev server
		"http://localhost:5173",  // Vite dev server
		"http://127.0.0.1:3000",
		"http://127.0.0.1:5173",
	}

	// Add production origins if in production
	if getEnv("ENVIRONMENT", "development") == "production" {
		// Add your production domain here
		// allowedOrigins = append(allowedOrigins, "https://yourdomain.com")
	}

	return &Config{
		Environment:    getEnv("ENVIRONMENT", "development"),
		DatabaseURL:    getEnv("DATABASE_URL", "postgres://postgres:password@localhost:5432/puskesmas?sslmode=disable"),
		JWTSecret:      getEnv("JWT_SECRET", "your-secret-key"),
		Port:           getEnv("PORT", "8080"),
		AllowedOrigins: allowedOrigins,
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
} 