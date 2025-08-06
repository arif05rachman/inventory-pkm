package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Medicine struct {
	ID          uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	Name        string    `json:"name" gorm:"not null"`
	GenericName string    `json:"generic_name"`
	Category    string    `json:"category"`
	Manufacturer string   `json:"manufacturer"`
	Description string    `json:"description"`
	Unit        string    `json:"unit"` // tablet, capsule, ml, etc.
	Price       float64   `json:"price"`
	IsActive    bool      `json:"is_active" gorm:"default:true"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`
	
	// Relationships
	Inventories []Inventory `json:"inventories,omitempty" gorm:"foreignKey:MedicineID"`
}

func (m *Medicine) BeforeCreate(tx *gorm.DB) error {
	if m.ID == uuid.Nil {
		m.ID = uuid.New()
	}
	return nil
} 