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
			// Inventory routes
			inventories := protected.Group("/inventories")
			{
				inventories.GET("", inventoryController.GetAllInventories)  // Without trailing slash
				inventories.GET("/", inventoryController.GetAllInventories) // With trailing slash
				inventories.GET("/:id", inventoryController.GetInventoryByID)
				inventories.POST("", inventoryController.CreateInventory)  // Without trailing slash
				inventories.POST("/", inventoryController.CreateInventory) // With trailing slash
				inventories.PUT("/:id", inventoryController.UpdateInventory)
				inventories.DELETE("/:id", inventoryController.DeleteInventory)
			}
		}
	}

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "OK",
			"message": "Puskesmas API is running",
		})
	})
}
