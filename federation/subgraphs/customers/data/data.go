package data

import "customers/graph/model"

// ME - Dados do usuário principal
var ME = &model.User{
	ID:          "id-1",
	Name:        "Michael",
	Cpf:         "123.456.789-10",
	Email:       "md@md.com.br",
	DateOfBirth: "1970/01/01",
	Avatar:      "avatar.png",
	Address:     ADDRESS,
}

// ADDRESS - Endereço do usuário
var ADDRESS = &model.Address{
	ID:         "id-address-1",
	Name:       "My house",
	Country:    "United States",
	State:      "ABC",
	City:       "XYZ",
	District:   "ABC",
	Street:     "Street Lorem Ipsum",
	Number:     "01",
	Complement: stringPtr("Near of Center Park"),
}

// Helper function para criar ponteiro de string
func stringPtr(s string) *string {
	return &s
}
