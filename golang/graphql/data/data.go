package data

import "benchmark/graph/model"

// ME - Dados do usuário principal
var ME = &model.User{
	ID:          "id-1",
	Name:        "Michael",
	Cpf:         "123.456.789-10",
	Email:       "md@md.com.br",
	DateOfBirth: "1970/01/01",
	Avatar:      "avatar.png",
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

// SERVICES - Serviços farmacêuticos
var SERVICES = []*model.Service{
	{
		ID:          "service-1",
		Name:        "Aplicação de Vacinas",
		Description: "Aplicação de vacinas contra COVID-19, gripe e outras doenças",
		Price:       25.9,
		Duration:    30,
		Category:    "Vacinação",
		Available:   true,
		Location:    "Unidade Centro",
	},
	{
		ID:          "service-2",
		Name:        "Teste de Glicemia",
		Description: "Medição de glicose no sangue para controle do diabetes",
		Price:       15.5,
		Duration:    15,
		Category:    "Exames",
		Available:   true,
		Location:    "Unidade Centro",
	},
	{
		ID:          "service-3",
		Name:        "Medição de Pressão",
		Description: "Verificação da pressão arterial",
		Price:       8.9,
		Duration:    10,
		Category:    "Exames",
		Available:   true,
		Location:    "Todas as unidades",
	},
	{
		ID:          "service-4",
		Name:        "Consulta Farmacêutica",
		Description: "Orientação sobre medicamentos e tratamentos",
		Price:       35.0,
		Duration:    45,
		Category:    "Consultoria",
		Available:   true,
		Location:    "Unidade Centro",
	},
	{
		ID:          "service-5",
		Name:        "Aplicação de Injeções",
		Description: "Aplicação de injeções intramusculares e subcutâneas",
		Price:       18.9,
		Duration:    20,
		Category:    "Procedimentos",
		Available:   true,
		Location:    "Unidade Centro",
	},
}

// CATEGORIES - Categorias de produtos
var CATEGORIES = []*model.Category{
	{
		ID:           "cat-1",
		Name:         "Medicamentos",
		Description:  "Medicamentos controlados e de venda livre",
		Icon:         "💊",
		ProductCount: 1250,
		ServiceCount: 0,
	},
	{
		ID:           "cat-2",
		Name:         "Vacinas",
		Description:  "Vacinas para prevenção de doenças",
		Icon:         "💉",
		ProductCount: 45,
		ServiceCount: 3,
	},
	{
		ID:           "cat-3",
		Name:         "Dermocosméticos",
		Description:  "Produtos para cuidados com a pele",
		Icon:         "🧴",
		ProductCount: 320,
		ServiceCount: 0,
	},
	{
		ID:           "cat-4",
		Name:         "Suplementos",
		Description:  "Vitaminas e suplementos alimentares",
		Icon:         "💊",
		ProductCount: 180,
		ServiceCount: 0,
	},
	{
		ID:           "cat-5",
		Name:         "Cuidados Pessoais",
		Description:  "Produtos de higiene e cuidados pessoais",
		Icon:         "🧼",
		ProductCount: 450,
		ServiceCount: 0,
	},
}

// FEATURED_PRODUCTS - Produtos em destaque
var FEATURED_PRODUCTS = []*model.FeaturedProductSection{
	{
		ID:    "featured-1",
		Title: "Medicamentos em Destaque",
		Products: []*model.Product{
			{
				ID:              "prod-1",
				Name:            "Paracetamol 500mg",
				Brand:           "Tylenol",
				QuantityInStock: 150,
				Price:           12.9,
				Gallery:         []string{"paracetamol1.jpg", "paracetamol2.jpg"},
				Description:     "Analgésico e antitérmico para dores e febre",
				Category:        "Medicamentos",
				Available:       true,
			},
			{
				ID:              "prod-2",
				Name:            "Ibuprofeno 400mg",
				Brand:           "Advil",
				QuantityInStock: 200,
				Price:           18.5,
				Gallery:         []string{"ibuprofeno1.jpg"},
				Description:     "Anti-inflamatório para dores e inflamações",
				Category:        "Medicamentos",
				Available:       true,
			},
		},
	},
	{
		ID:    "featured-2",
		Title: "Suplementos Populares",
		Products: []*model.Product{
			{
				ID:              "prod-3",
				Name:            "Vitamina D3 2000UI",
				Brand:           "Addera",
				QuantityInStock: 80,
				Price:           45.9,
				Gallery:         []string{"vitamina-d1.jpg"},
				Description:     "Suplemento de vitamina D para ossos e imunidade",
				Category:        "Suplementos",
				Available:       true,
			},
		},
	},
}

// OFFER_SECTIONS - Seções de ofertas
var OFFER_SECTIONS = []*model.OfferSection{
	{
		ID:    "offer-1",
		Title: "Ofertas da Semana",
		Products: []*model.Product{
			{
				ID:              "prod-4",
				Name:            "Protetor Solar FPS 60",
				Brand:           "Neutrogena",
				QuantityInStock: 120,
				Price:           35.9,
				Gallery:         []string{"protetor1.jpg", "protetor2.jpg"},
				Description:     "Protetor solar para rosto e corpo",
				Category:        "Dermocosméticos",
				Available:       true,
			},
			{
				ID:              "prod-5",
				Name:            "Shampoo Anticaspa",
				Brand:           "Head & Shoulders",
				QuantityInStock: 90,
				Price:           22.9,
				Gallery:         []string{"shampoo1.jpg"},
				Description:     "Shampoo para controle da caspa",
				Category:        "Cuidados Pessoais",
				Available:       true,
			},
		},
	},
	{
		ID:    "offer-2",
		Title: "Promoções de Vacinas",
		Products: []*model.Product{
			{
				ID:              "prod-6",
				Name:            "Vacina da Gripe 2024",
				Brand:           "Butantan",
				QuantityInStock: 50,
				Price:           89.9,
				Gallery:         []string{"vacina-gripe1.jpg"},
				Description:     "Vacina contra influenza para temporada 2024",
				Category:        "Vacinas",
				Available:       true,
			},
		},
	},
}

// Helper function para criar ponteiro de string
func stringPtr(s string) *string {
	return &s
}
