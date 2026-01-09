package module

import (
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"math/big"
	"net/http"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/wundergraph/cosmo/router/core"
)

func init() {
	// Register your module here
	core.RegisterModule(&JWTModule{})
}

const (
	ModuleID = "com.drogaraia.custom-jwt"
)

// JWKS representa a estrutura do JWKS
type JWKS struct {
	Keys []JWK `json:"keys"`
}

type JWK struct {
	Kty string `json:"kty"`
	Kid string `json:"kid"`
	Use string `json:"use"`
	N   string `json:"n"`
	E   string `json:"e"`
}

// JWTModule é nosso módulo customizado para validação JWT
type JWTModule struct {
	publicKeys map[string]*rsa.PublicKey
}

func (m *JWTModule) Provision(ctx *core.ModuleContext) error {
	m.publicKeys = make(map[string]*rsa.PublicKey)

	// Carregar JWKS inicial
	if err := m.LoadJWKS(); err != nil {
		return fmt.Errorf("erro ao carregar JWKS: %v", err)
	}

	// Iniciar refresh automático
	go m.RefreshJWKS()

	fmt.Printf("🚀 Módulo JWT customizado inicializado\n")
	return nil
}

// LoadJWKS carrega as chaves públicas do JWKS
func (m *JWTModule) LoadJWKS() error {
	jwksURL := "https://login.stg.drogaraia.com.br/2aae66c4-847d-478c-93a8-7f779bcd8397/discovery/v2.0/keys?p=B2C_1A_SIGNIN"
	resp, err := http.Get(jwksURL)
	if err != nil {
		return fmt.Errorf("erro ao buscar JWKS: %v", err)
	}
	defer resp.Body.Close()

	var jwks JWKS
	if err := json.NewDecoder(resp.Body).Decode(&jwks); err != nil {
		return fmt.Errorf("erro ao decodificar JWKS: %v", err)
	}

	for _, key := range jwks.Keys {
		if key.Kty == "RSA" && key.Use == "sig" {
			publicKey, err := m.jwkToRSAPublicKey(key)
			if err != nil {
				fmt.Printf("❌ Erro ao converter chave %s: %v\n", key.Kid, err)
				continue
			}
			m.publicKeys[key.Kid] = publicKey
			fmt.Printf("✅ Chave carregada: %s\n", key.Kid)
		}
	}

	return nil
}

// jwkToRSAPublicKey converte JWK para RSA Public Key
func (m *JWTModule) jwkToRSAPublicKey(jwk JWK) (*rsa.PublicKey, error) {
	// Decodificar n (módulo)
	nBytes, err := base64.RawURLEncoding.DecodeString(jwk.N)
	if err != nil {
		return nil, fmt.Errorf("erro ao decodificar n: %v", err)
	}

	// Decodificar e (expoente)
	eBytes, err := base64.RawURLEncoding.DecodeString(jwk.E)
	if err != nil {
		return nil, fmt.Errorf("erro ao decodificar e: %v", err)
	}

	// Converter para big.Int
	n := new(big.Int).SetBytes(nBytes)
	e := new(big.Int).SetBytes(eBytes)

	// Criar chave pública RSA
	publicKey := &rsa.PublicKey{
		N: n,
		E: int(e.Int64()),
	}

	return publicKey, nil
}

// ValidateJWT valida o token JWT
func (m *JWTModule) ValidateJWT(tokenString string) (*jwt.Token, error) {
	// Parse do token
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		// Verificar algoritmo
		if _, ok := token.Method.(*jwt.SigningMethodRSA); !ok {
			return nil, fmt.Errorf("algoritmo inesperado: %v", token.Header["alg"])
		}

		// Obter kid do header
		kid, ok := token.Header["kid"].(string)
		if !ok {
			return nil, fmt.Errorf("kid não encontrado no header")
		}

		// Buscar chave pública
		publicKey, exists := m.publicKeys[kid]
		if !exists {
			return nil, fmt.Errorf("chave pública não encontrada para kid: %s", kid)
		}

		return publicKey, nil
	})

	if err != nil {
		return nil, fmt.Errorf("erro ao validar token: %v", err)
	}

	if !token.Valid {
		return nil, fmt.Errorf("token inválido")
	}

	return token, nil
}

// Middleware implementa a validação JWT
func (m *JWTModule) Middleware(ctx core.RequestContext, next http.Handler) {
	// Extrair token do header Authorization
	authHeader := ctx.Request().Header.Get("Authorization")
	fmt.Printf("🔍 [JWT] Authorization header: %s\n", authHeader[:min(50, len(authHeader))]+"...")

	if authHeader == "" {
		next.ServeHTTP(ctx.ResponseWriter(), ctx.Request())
		return
	}

	// Verificar prefixo Bearer
	if !strings.HasPrefix(authHeader, "Bearer ") {
		fmt.Println("⚠️ [JWT] Token sem prefixo 'Bearer '")
		core.WriteResponseError(ctx, fmt.Errorf("formato de token inválido"))
		return
	}

	tokenString := strings.TrimPrefix(authHeader, "Bearer ")
	fmt.Printf("🔑 [JWT] Token extraído: %s...\n", tokenString[:min(50, len(tokenString))])

	// Validar JWT
	token, err := m.ValidateJWT(tokenString)
	if err != nil {
		fmt.Printf("❌ [JWT] Erro na validação: %v\n", err)
		core.WriteResponseError(ctx, fmt.Errorf("token inválido: %v", err))
		return
	}

	fmt.Println("✅ [JWT] Token validado com sucesso")

	// Extrair claims
	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		core.WriteResponseError(ctx, fmt.Errorf("erro ao extrair claims"))
		return
	}

	// Definir contexto de autenticação usando ctx.Set() como no exemplo
	ctx.Set("jwt-claims", claims)
	ctx.Set("user-id", claims["sub"].(string))

	fmt.Printf("🔐 Usuário autenticado - User ID: %s, CPF: %s\n",
		claims["sub"].(string), claims["extension_CPF"].(string))

	next.ServeHTTP(ctx.ResponseWriter(), ctx.Request())
}

// OnOriginRequest adiciona headers customizados para os subgraphs
func (m *JWTModule) OnOriginRequest(request *http.Request, ctx core.RequestContext) (*http.Request, *http.Response) {
	fmt.Printf("🚀 [JWT] OnOriginRequest - URL: %s\n", request.URL.String())

	// Obter claims do contexto usando ctx.Get()
	if claimsInterface, _ := ctx.Get("jwt-claims"); claimsInterface != nil {
		if claims, ok := claimsInterface.(jwt.MapClaims); ok {
			fmt.Println("📋 [JWT] Claims encontrados no contexto")

			// Adicionar headers customizados
			if cpf, ok := claims["extension_CPF"].(string); ok {
				request.Header.Set("x-user-id", cpf)
				request.Header.Set("x-user-cpf", cpf)
				fmt.Printf("✅ [JWT] Header x-user-cpf adicionado: %s\n", cpf)
			} else {
				fmt.Println("⚠️ [JWT] CPF não encontrado nos claims")
			}

			if customerID, ok := claims["extension_idMsCustomer"].(string); ok {
				request.Header.Set("x-user-customer-id", customerID)
				fmt.Printf("✅ [JWT] Header x-user-customer-id adicionado: %s\n", customerID)
			}
		} else {
			fmt.Println("⚠️ [JWT] Claims não são do tipo jwt.MapClaims")
		}
	} else {
		fmt.Println("⚠️ [JWT] Nenhum claim encontrado no contexto")
	}

	// Propagar Authorization
	if authHeader := ctx.Request().Header.Get("Authorization"); authHeader != "" {
		request.Header.Set("Authorization", authHeader)
		fmt.Println("✅ [JWT] Authorization header propagado")
	}

	return request, nil
}

// RefreshJWKS atualiza as chaves JWKS periodicamente
func (m *JWTModule) RefreshJWKS() {
	ticker := time.NewTicker(10 * time.Minute)
	for range ticker.C {
		fmt.Println("🔄 Atualizando JWKS...")
		if err := m.LoadJWKS(); err != nil {
			fmt.Printf("❌ Erro ao atualizar JWKS: %v\n", err)
		} else {
			fmt.Println("✅ JWKS atualizado com sucesso")
		}
	}
}

func (m *JWTModule) Module() core.ModuleInfo {
	return core.ModuleInfo{
		// This is the ID of your module, it must be unique
		ID: ModuleID,
		New: func() core.Module {
			return &JWTModule{}
		},
	}
}

var _ interface {
	core.EnginePreOriginHandler
	core.RouterMiddlewareHandler
	core.Provisioner
} = (*JWTModule)(nil)
