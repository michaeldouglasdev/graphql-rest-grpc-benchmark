const crypto = require('crypto');

// Dados da chave JWKS
const jwks = {
  "kty": "RSA",
  "e": "AQAB",
  "n": "xKoS_1Av5ZdcEYPZBmRgGDS5dsE2x7CJ_5GCWGwKkeMysxwQYyJNhaxnw6k5lHSrfwnBAVl82Bj_oQK7N1PJNf_tt3b-U5jMWA11AxJDliA_v3--NW1cXMra2Zz1sTnRevggdTrWzUvpyeLKJqsDuKvvj2tILcXDVwFj_ZPA04oh2YBZOtEKAlPF4TR3fC7gbO7uQbZOnLugzVdpE5dDpiBK4y7cmwW-Weng93r26dhyZ8EC7ZZoknjz4_JZ_aKwIC-p-K_Gui4s_E4XZQwFzd1AvdrY24D7CoSmIbCSfWj-HzZVSYk2sU5OttdO7EVgWyGQP2IP0MAohku_EQxQyQ"
};

// Converter base64url para Buffer
function base64urlToBuffer(base64url) {
  // Adicionar padding se necessário
  const padding = '='.repeat((4 - base64url.length % 4) % 4);
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/') + padding;
  return Buffer.from(base64, 'base64');
}

// Converter JWKS para PEM
function jwksToPem(jwks) {
  // Criar chave RSA diretamente do JWKS
  const key = crypto.createPublicKey({
    key: {
      kty: jwks.kty,
      n: jwks.n,
      e: jwks.e
    },
    format: 'jwk'
  });
  
  // Exportar como PEM
  return key.export({ type: 'spki', format: 'pem' });
}

try {
  const pemKey = jwksToPem(jwks);
  console.log('🔑 Chave Pública PEM:');
  console.log(pemKey);
} catch (error) {
  console.error('❌ Erro ao converter:', error.message);
}
