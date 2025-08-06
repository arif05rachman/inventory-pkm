package controllers

import (
	"net/http"
	"strconv"

	"puskesmas/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type MedicineController struct {
	db *gorm.DB
}

func NewMedicineController(db *gorm.DB) *MedicineController {
	return &MedicineController{db: db}
}

func (mc *MedicineController) GetAllMedicines(c *gin.Context) {
	var medicines []models.Medicine
	
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	offset := (page - 1) * limit

	if err := mc.db.Offset(offset).Limit(limit).Find(&medicines).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch medicines"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"medicines": medicines,
		"page":      page,
		"limit":     limit,
	})
}

func (mc *MedicineController) GetMedicineByID(c *gin.Context) {
	id := c.Param("id")
	medicineID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid medicine ID"})
		return
	}

	var medicine models.Medicine
	if err := mc.db.Where("id = ?", medicineID).First(&medicine).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Medicine not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"medicine": medicine})
}

func (mc *MedicineController) CreateMedicine(c *gin.Context) {
	var medicine models.Medicine
	if err := c.ShouldBindJSON(&medicine); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := mc.db.Create(&medicine).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create medicine"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":  "Medicine created successfully",
		"medicine": medicine,
	})
}

func (mc *MedicineController) UpdateMedicine(c *gin.Context) {
	id := c.Param("id")
	medicineID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid medicine ID"})
		return
	}

	var medicine models.Medicine
	if err := mc.db.Where("id = ?", medicineID).First(&medicine).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Medicine not found"})
		return
	}

	if err := c.ShouldBindJSON(&medicine); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := mc.db.Save(&medicine).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update medicine"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":  "Medicine updated successfully",
		"medicine": medicine,
	})
}

func (mc *MedicineController) DeleteMedicine(c *gin.Context) {
	id := c.Param("id")
	medicineID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid medicine ID"})
		return
	}

	if err := mc.db.Where("id = ?", medicineID).Delete(&models.Medicine{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete medicine"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Medicine deleted successfully"})
} 