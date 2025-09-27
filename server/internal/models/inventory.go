package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Inventory struct {
	ID            uuid.UUID      `json:"id" gorm:"type:uuid;primary_key;default:gen_random_uuid()"`
	ItemName      string         `json:"item_name" gorm:"not null"`
	Category      string         `json:"category"`
	Quantity      int            `json:"quantity"`
	Unit          string         `json:"unit"`
	ExpiryDate    time.Time      `json:"expiry_date"`
	PurchaseDate  time.Time      `json:"purchase_date"`
	Supplier      string         `json:"supplier"`
	PurchasePrice float64        `json:"purchase_price"`
	Status        string         `json:"status" gorm:"default:'available'"` // available, expired, low-stock
	CreatedAt     time.Time      `json:"created_at"`
	UpdatedAt     time.Time      `json:"updated_at"`
	DeletedAt     gorm.DeletedAt `json:"-" gorm:"index"`
}

func (i *Inventory) BeforeCreate(tx *gorm.DB) error {
	if i.ID == uuid.Nil {
		i.ID = uuid.New()
	}
	return nil
}
