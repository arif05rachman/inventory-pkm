package controllers

import (
	"net/http"
	"strconv"

	"puskesmas/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type MedicalRecordController struct {
	db *gorm.DB
}

func NewMedicalRecordController(db *gorm.DB) *MedicalRecordController {
	return &MedicalRecordController{db: db}
}

func (mrc *MedicalRecordController) GetAllMedicalRecords(c *gin.Context) {
	var records []models.MedicalRecord
	
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	offset := (page - 1) * limit

	if err := mrc.db.Preload("Patient").Preload("Doctor").Offset(offset).Limit(limit).Find(&records).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch medical records"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"medical_records": records,
		"page":           page,
		"limit":          limit,
	})
}

func (mrc *MedicalRecordController) GetMedicalRecordByID(c *gin.Context) {
	id := c.Param("id")
	recordID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid medical record ID"})
		return
	}

	var record models.MedicalRecord
	if err := mrc.db.Preload("Patient").Preload("Doctor").Where("id = ?", recordID).First(&record).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Medical record not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"medical_record": record})
}

func (mrc *MedicalRecordController) CreateMedicalRecord(c *gin.Context) {
	var record models.MedicalRecord
	if err := c.ShouldBindJSON(&record); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := mrc.db.Create(&record).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create medical record"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":        "Medical record created successfully",
		"medical_record": record,
	})
}

func (mrc *MedicalRecordController) UpdateMedicalRecord(c *gin.Context) {
	id := c.Param("id")
	recordID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid medical record ID"})
		return
	}

	var record models.MedicalRecord
	if err := mrc.db.Where("id = ?", recordID).First(&record).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Medical record not found"})
		return
	}

	if err := c.ShouldBindJSON(&record); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := mrc.db.Save(&record).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update medical record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":        "Medical record updated successfully",
		"medical_record": record,
	})
}

func (mrc *MedicalRecordController) DeleteMedicalRecord(c *gin.Context) {
	id := c.Param("id")
	recordID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid medical record ID"})
		return
	}

	if err := mrc.db.Where("id = ?", recordID).Delete(&models.MedicalRecord{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete medical record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Medical record deleted successfully"})
} 