package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Appointment struct {
	ID          uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	PatientID   uuid.UUID `json:"patient_id" gorm:"type:uuid;not null"`
	DoctorID    uuid.UUID `json:"doctor_id" gorm:"type:uuid;not null"`
	AppointmentDate time.Time `json:"appointment_date"`
	Status      string    `json:"status" gorm:"default:'scheduled'"` // scheduled, completed, cancelled, no-show
	Notes       string    `json:"notes"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`
	
	// Relationships
	Patient Patient `json:"patient,omitempty" gorm:"foreignKey:PatientID"`
	Doctor  User    `json:"doctor,omitempty" gorm:"foreignKey:DoctorID"`
}

func (a *Appointment) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
} 