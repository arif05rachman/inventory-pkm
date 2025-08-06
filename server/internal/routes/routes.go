package routes

import (
	"puskesmas/internal/controllers"
	"puskesmas/internal/middleware"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetupRoutes(router *gin.Engine, db *gorm.DB) {
	// Initialize controllers
	authController := controllers.NewAuthController(db)
	patientController := controllers.NewPatientController(db)
	appointmentController := controllers.NewAppointmentController(db)
	medicalRecordController := controllers.NewMedicalRecordController(db)
	medicineController := controllers.NewMedicineController(db)
	inventoryController := controllers.NewInventoryController(db)

	// API routes
	api := router.Group("/api")
	{
		// Auth routes
		auth := api.Group("/auth")
		{
			auth.POST("/login", authController.Login)
			auth.POST("/register", authController.Register)
			auth.GET("/profile", middleware.AuthMiddleware(), authController.GetProfile)
		}

		// Protected routes
		protected := api.Group("/")
		protected.Use(middleware.AuthMiddleware())
		{
			// Patient routes
			patients := protected.Group("/patients")
			{
				patients.GET("", patientController.GetAllPatients)      // Without trailing slash
				patients.GET("/", patientController.GetAllPatients)     // With trailing slash
				patients.GET("/:id", patientController.GetPatientByID)
				patients.POST("", patientController.CreatePatient)      // Without trailing slash
				patients.POST("/", patientController.CreatePatient)     // With trailing slash
				patients.PUT("/:id", patientController.UpdatePatient)
				patients.DELETE("/:id", patientController.DeletePatient)
			}

			// Appointment routes
			appointments := protected.Group("/appointments")
			{
				appointments.GET("", appointmentController.GetAllAppointments)      // Without trailing slash
				appointments.GET("/", appointmentController.GetAllAppointments)     // With trailing slash
				appointments.GET("/:id", appointmentController.GetAppointmentByID)
				appointments.POST("", appointmentController.CreateAppointment)      // Without trailing slash
				appointments.POST("/", appointmentController.CreateAppointment)     // With trailing slash
				appointments.PUT("/:id", appointmentController.UpdateAppointment)
				appointments.DELETE("/:id", appointmentController.DeleteAppointment)
			}

			// Medical record routes
			medicalRecords := protected.Group("/medical-records")
			{
				medicalRecords.GET("", medicalRecordController.GetAllMedicalRecords)      // Without trailing slash
				medicalRecords.GET("/", medicalRecordController.GetAllMedicalRecords)     // With trailing slash
				medicalRecords.GET("/:id", medicalRecordController.GetMedicalRecordByID)
				medicalRecords.POST("", medicalRecordController.CreateMedicalRecord)      // Without trailing slash
				medicalRecords.POST("/", medicalRecordController.CreateMedicalRecord)     // With trailing slash
				medicalRecords.PUT("/:id", medicalRecordController.UpdateMedicalRecord)
				medicalRecords.DELETE("/:id", medicalRecordController.DeleteMedicalRecord)
			}

			// Medicine routes
			medicines := protected.Group("/medicines")
			{
				medicines.GET("", medicineController.GetAllMedicines)      // Without trailing slash
				medicines.GET("/", medicineController.GetAllMedicines)     // With trailing slash
				medicines.GET("/:id", medicineController.GetMedicineByID)
				medicines.POST("", medicineController.CreateMedicine)      // Without trailing slash
				medicines.POST("/", medicineController.CreateMedicine)     // With trailing slash
				medicines.PUT("/:id", medicineController.UpdateMedicine)
				medicines.DELETE("/:id", medicineController.DeleteMedicine)
			}

			// Inventory routes
			inventories := protected.Group("/inventories")
			{
				inventories.GET("", inventoryController.GetAllInventories)      // Without trailing slash
				inventories.GET("/", inventoryController.GetAllInventories)     // With trailing slash
				inventories.GET("/:id", inventoryController.GetInventoryByID)
				inventories.POST("", inventoryController.CreateInventory)      // Without trailing slash
				inventories.POST("/", inventoryController.CreateInventory)     // With trailing slash
				inventories.PUT("/:id", inventoryController.UpdateInventory)
				inventories.DELETE("/:id", inventoryController.DeleteInventory)
			}
		}
	}

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "OK",
			"message": "Puskesmas API is running",
		})
	})
} 