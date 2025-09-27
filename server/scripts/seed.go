package main

import (
	"log"
	"time"

	"puskesmas/internal/config"
	"puskesmas/internal/models"
	"puskesmas/pkg/database"
	"puskesmas/pkg/utils"

	"github.com/joho/godotenv"
	"gorm.io/gorm"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using system environment variables")
	}

	// Initialize configuration
	cfg := config.New()

	// Initialize database
	db, err := database.InitDB(cfg.DatabaseURL)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	log.Println("Starting database seeding...")

	// Seed users
	seedUsers(db)

	// Seed inventories
	seedInventories(db)

	log.Println("Database seeding completed successfully!")
}

func seedUsers(db *gorm.DB) {
	// Check if users already exist
	var count int64
	db.Model(&models.User{}).Count(&count)
	if count > 0 {
		log.Println("Users already exist, skipping...")
		return
	}

	// Hash password
	hashedPassword, err := utils.HashPassword("password123")
	if err != nil {
		log.Fatal("Failed to hash password:", err)
	}

	users := []models.User{
		{
			Username: "admin",
			Email:    "admin@puskesmas.com",
			Password: hashedPassword,
			FullName: "Administrator",
			Phone:    "+628123456789",
			Role:     "admin",
		},
		{
			Username: "doctor1",
			Email:    "doctor1@puskesmas.com",
			Password: hashedPassword,
			FullName: "Dr. Jane Smith",
			Phone:    "+628123456790",
			Role:     "doctor",
		},
		{
			Username: "nurse1",
			Email:    "nurse1@puskesmas.com",
			Password: hashedPassword,
			FullName: "Nurse John Doe",
			Phone:    "+628123456791",
			Role:     "nurse",
		},
	}

	for _, user := range users {
		if err := db.Create(&user).Error; err != nil {
			log.Printf("Failed to create user %s: %v", user.Username, err)
		} else {
			log.Printf("Created user: %s", user.Username)
		}
	}
}

func seedInventories(db *gorm.DB) {
	// Check if inventories already exist
	var count int64
	db.Model(&models.Inventory{}).Count(&count)
	if count > 0 {
		log.Println("Inventories already exist, skipping...")
		return
	}

	inventories := []models.Inventory{
		{
			ItemName:      "Paracetamol",
			Category:      "Medicine",
			Quantity:      100,
			Unit:          "tablet",
			ExpiryDate:    time.Now().AddDate(2, 0, 0), // 2 years from now
			PurchaseDate:  time.Now(),
			Supplier:      "PT Supplier Utama",
			PurchasePrice: 4000,
			Status:        "available",
		},
		{
			ItemName:      "Amoxicillin",
			Category:      "Medicine",
			Quantity:      50,
			Unit:          "capsule",
			ExpiryDate:    time.Now().AddDate(1, 6, 0), // 1.5 years from now
			PurchaseDate:  time.Now(),
			Supplier:      "PT Supplier Utama",
			PurchasePrice: 12000,
			Status:        "available",
		},
		{
			ItemName:      "Omeprazole",
			Category:      "Medicine",
			Quantity:      75,
			Unit:          "capsule",
			ExpiryDate:    time.Now().AddDate(1, 0, 0), // 1 year from now
			PurchaseDate:  time.Now(),
			Supplier:      "PT Supplier Utama",
			PurchasePrice: 6000,
			Status:        "available",
		},
	}

	for _, inventory := range inventories {
		if err := db.Create(&inventory).Error; err != nil {
			log.Printf("Failed to create inventory for %s: %v", inventory.ItemName, err)
		} else {
			log.Printf("Created inventory: %s", inventory.ItemName)
		}
	}
}
