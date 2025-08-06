package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type MedicalRecord struct {
	ID              uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	PatientID       uuid.UUID `json:"patient_id" gorm:"type:uuid;not null"`
	DoctorID        uuid.UUID `json:"doctor_id" gorm:"type:uuid;not null"`
	VisitDate       time.Time `json:"visit_date"`
	ChiefComplaint  string    `json:"chief_complaint"`
	Diagnosis       string    `json:"diagnosis"`
	Treatment       string    `json:"treatment"`
	Prescription    string    `json:"prescription"`
	Notes           string    `json:"notes"`
	VitalSigns      string    `json:"vital_signs"` // JSON string for blood pressure, temperature, etc.
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
	DeletedAt       gorm.DeletedAt `json:"-" gorm:"index"`
	
	// Relationships
	Patient Patient `json:"patient,omitempty" gorm:"foreignKey:PatientID"`
	Doctor  User    `json:"doctor,omitempty" gorm:"foreignKey:DoctorID"`
}

func (m *MedicalRecord) BeforeCreate(tx *gorm.DB) error {
	if m.ID == uuid.Nil {
		m.ID = uuid.New()
	}
	return nil
} 