package main

import (
	"io"
	"log"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
)

const defaultPort = "4008"

// Product representa um produto
type Product struct {
	ID              string   `json:"id"`
	Name            string   `json:"name"`
	Brand           string   `json:"brand"`
	QuantityInStock int      `json:"quantityInStock"`
	Price           float64  `json:"price"`
	Gallery         []string `json:"gallery"`
	Description     string   `json:"description"`
	Category        string   `json:"category"`
	Available       bool     `json:"available"`
}

// User representa um usuário
type User struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Cpf         string  `json:"cpf"`
	Email       string  `json:"email"`
	DateOfBirth string  `json:"dateOfBirth"`
	Avatar      string  `json:"avatar"`
	Address     Address `json:"address"`
}

// Address representa um endereço
type Address struct {
	ID         string  `json:"id"`
	Name       string  `json:"name"`
	Country    string  `json:"country"`
	State      string  `json:"state"`
	City       string  `json:"city"`
	District   string  `json:"district"`
	Street     string  `json:"street"`
	Number     string  `json:"number"`
	Complement *string `json:"complement"`
}

// Service representa um serviço farmacêutico
type Service struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Description string  `json:"description"`
	Price       float64 `json:"price"`
	Duration    int     `json:"duration"`
	Category    string  `json:"category"`
	Available   bool    `json:"available"`
	Location    string  `json:"location"`
}

// FeaturedProductSection representa uma seção de produtos em destaque
type FeaturedProductSection struct {
	ID       string    `json:"id"`
	Title    string    `json:"title"`
	Products []Product `json:"products"`
}

// OfferSection representa uma seção de ofertas
type OfferSection struct {
	ID       string    `json:"id"`
	Title    string    `json:"title"`
	Products []Product `json:"products"`
}

func main() {
	// Configurar modo do Gin
	gin.SetMode(gin.ReleaseMode)

	// Criar router do Gin sem logger
	r := gin.New()

	// Middleware
	// r.Use(gin.Logger()) // Desabilitado para benchmarks
	r.Use(gin.Recovery())
	r.Use(corsMiddleware())

	// Desabilitar logs do Gin completamente
	gin.DefaultWriter = io.Discard
	gin.DefaultErrorWriter = io.Discard

	// Desabilitar logs do Gin de forma mais agressiva
	gin.DisableConsoleColor()
	gin.SetMode(gin.ReleaseMode)

	// Rotas básicas
	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"message": "REST API Server with Gin",
			"version": "1.0.0",
			"endpoints": []string{
				"GET /api/v1/me",
				"GET /api/v1/featured-products",
				"GET /api/v1/offers",
				"GET /api/v1/services",
				"GET /api/v1/categories",
			},
		})
	})

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "healthy",
			"service": "rest-api",
		})
	})

	// API v1 - Endpoints equivalentes ao GraphQL
	v1 := r.Group("/api/v1")
	{
		// Dados do usuário atual
		v1.GET("/me", getMe)

		// Produtos em destaque
		v1.GET("/featured-products", getFeaturedProducts)

		// Seções de ofertas
		v1.GET("/offers", getOffers)

		// Serviços farmacêuticos
		v1.GET("/services", getServices)

		// Categorias
		v1.GET("/categories", getCategories)
	}

	// Obter porta
	port := os.Getenv("REST_PORT")
	if port == "" {
		port = defaultPort
	}

	log.Printf("Starting REST server with Gin on port %s", port)
	log.Printf("API available at: http://localhost:%s/api/v1", port)

	// Iniciar servidor
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to start REST server:", err)
	}
}

// Middleware CORS
func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Accept, Authorization")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}

// Helper function para criar ponteiro de string
func stringPtr(s string) *string {
	return &s
}

// getMe retorna dados do usuário atual
func getMe(c *gin.Context) {
	user := User{
		ID:          "id-1",
		Name:        "Michael",
		Cpf:         "123.456.789-10",
		Email:       "md@md.com.br",
		DateOfBirth: "1970/01/01",
		Avatar:      "avatar.png",
		Address: Address{
			ID:         "id-address-1",
			Name:       "My house",
			Country:    "United States",
			State:      "ABC",
			City:       "XYZ",
			District:   "ABC",
			Street:     "Street Lorem Ipsum",
			Number:     "01",
			Complement: stringPtr("Near of Center Park"),
		},
	}

	c.JSON(http.StatusOK, user)
}

// getFeaturedProducts retorna seções de produtos em destaque
func getFeaturedProducts(c *gin.Context) {
	sections := []FeaturedProductSection{
		{
			ID:    "featured-1",
			Title: "Medicamentos em Destaque",
			Products: []Product{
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
			Products: []Product{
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

	c.JSON(http.StatusOK, gin.H{
		"data":  sections,
		"count": len(sections),
	})
}

// getOffers retorna seções de ofertas
func getOffers(c *gin.Context) {
	sections := []OfferSection{
		{
			ID:    "offer-1",
			Title: "Ofertas da Semana",
			Products: []Product{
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
			Products: []Product{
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

	c.JSON(http.StatusOK, gin.H{
		"data":  sections,
		"count": len(sections),
	})
}

// getServices retorna lista de serviços farmacêuticos
func getServices(c *gin.Context) {
	services := []Service{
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

	c.JSON(http.StatusOK, gin.H{
		"data":  services,
		"count": len(services),
	})
}

// Category representa uma categoria
type Category struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	Description  string `json:"description"`
	Icon         string `json:"icon"`
	ProductCount int    `json:"productCount"`
	ServiceCount int    `json:"serviceCount"`
}

// getCategories retorna lista de categorias
func getCategories(c *gin.Context) {
	categories := []Category{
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

	c.JSON(http.StatusOK, gin.H{
		"data":  categories,
		"count": len(categories),
	})
}
