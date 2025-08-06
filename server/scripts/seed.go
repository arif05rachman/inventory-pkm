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

	// Seed patients
	seedPatients(db)

	// Seed medicines
	seedMedicines(db)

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

func seedPatients(db *gorm.DB) {
	// Check if patients already exist
	var count int64
	db.Model(&models.Patient{}).Count(&count)
	if count > 0 {
		log.Println("Patients already exist, skipping...")
		return
	}

	patients := []models.Patient{
		{
			NIK:              "1234567890123456",
			FullName:         "Ahmad Rizki",
			DateOfBirth:      time.Date(1990, 5, 15, 0, 0, 0, 0, time.UTC),
			Gender:           "male",
			Address:          "Jl. Sudirman No. 123, Jakarta",
			Phone:            "+628123456792",
			BloodType:        "O+",
			Allergies:        "None",
			EmergencyContact: "Siti Aminah",
			EmergencyPhone:   "+628123456793",
		},
		{
			NIK:              "2345678901234567",
			FullName:         "Siti Nurhaliza",
			DateOfBirth:      time.Date(1985, 8, 20, 0, 0, 0, 0, time.UTC),
			Gender:           "female",
			Address:          "Jl. Thamrin No. 456, Jakarta",
			Phone:            "+628123456794",
			BloodType:        "A+",
			Allergies:        "Penicillin",
			EmergencyContact: "Ahmad Rizki",
			EmergencyPhone:   "+628123456792",
		},
		{
			NIK:              "3456789012345678",
			FullName:         "Budi Santoso",
			DateOfBirth:      time.Date(1995, 3, 10, 0, 0, 0, 0, time.UTC),
			Gender:           "male",
			Address:          "Jl. Gatot Subroto No. 789, Jakarta",
			Phone:            "+628123456795",
			BloodType:        "B+",
			Allergies:        "None",
			EmergencyContact: "Dewi Sartika",
			EmergencyPhone:   "+628123456796",
		},
	}

	for _, patient := range patients {
		if err := db.Create(&patient).Error; err != nil {
			log.Printf("Failed to create patient %s: %v", patient.FullName, err)
		} else {
			log.Printf("Created patient: %s", patient.FullName)
		}
	}
}

func seedMedicines(db *gorm.DB) {
	// Check if medicines already exist
	var count int64
	db.Model(&models.Medicine{}).Count(&count)
	if count > 0 {
		log.Println("Medicines already exist, skipping...")
		return
	}

	medicines := []models.Medicine{
		{
			Name:         "Paracetamol",
			GenericName:  "Acetaminophen",
			Category:     "Analgesic",
			Manufacturer: "PT Kimia Farma",
			Description:  "Pain reliever and fever reducer",
			Unit:         "tablet",
			Price:        5000,
		},
		{
			Name:         "Amoxicillin",
			GenericName:  "Amoxicillin",
			Category:     "Antibiotic",
			Manufacturer: "PT Dexa Medica",
			Description:  "Broad-spectrum antibiotic",
			Unit:         "capsule",
			Price:        15000,
		},
		{
			Name:         "Omeprazole",
			GenericName:  "Omeprazole",
			Category:     "Proton Pump Inhibitor",
			Manufacturer: "PT Kalbe Farma",
			Description:  "Reduces stomach acid production",
			Unit:         "capsule",
			Price:        8000,
		},
	}

	for _, medicine := range medicines {
		if err := db.Create(&medicine).Error; err != nil {
			log.Printf("Failed to create medicine %s: %v", medicine.Name, err)
		} else {
			log.Printf("Created medicine: %s", medicine.Name)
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

	// Get medicine IDs
	var medicines []models.Medicine
	if err := db.Find(&medicines).Error; err != nil {
		log.Printf("Failed to fetch medicines: %v", err)
		return
	}

	if len(medicines) == 0 {
		log.Println("No medicines found, skipping inventory seeding...")
		return
	}

	inventories := []models.Inventory{
		{
			MedicineID:    medicines[0].ID,
			BatchNumber:   "BATCH001",
			Quantity:      100,
			ExpiryDate:    time.Now().AddDate(2, 0, 0), // 2 years from now
			PurchaseDate:  time.Now(),
			Supplier:      "PT Supplier Utama",
			PurchasePrice: 4000,
			Status:        "available",
		},
		{
			MedicineID:    medicines[1].ID,
			BatchNumber:   "BATCH002",
			Quantity:      50,
			ExpiryDate:    time.Now().AddDate(1, 6, 0), // 1.5 years from now
			PurchaseDate:  time.Now(),
			Supplier:      "PT Supplier Utama",
			PurchasePrice: 12000,
			Status:        "available",
		},
		{
			MedicineID:    medicines[2].ID,
			BatchNumber:   "BATCH003",
			Quantity:      75,
			ExpiryDate:    time.Now().AddDate(1, 0, 0), // 1 year from now
			PurchaseDate:  time.Now(),
			Supplier:      "PT Supplier Utama",
			PurchasePrice: 6000,
			Status:        "available",
		},
	}

	for _, inventory := range inventories {
		if err := db.Create(&inventory).Error; err != nil {
			log.Printf("Failed to create inventory for batch %s: %v", inventory.BatchNumber, err)
		} else {
			log.Printf("Created inventory: Batch %s", inventory.BatchNumber)
		}
	}
}
