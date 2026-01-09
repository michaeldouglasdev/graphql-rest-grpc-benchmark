// Teste simples para verificar interceptação de JWT
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/graphql';
const QUERY = '{ me { id name cpf email } }';

// Token válido
const VALID_TOKEN = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IkFsX3U0VERBVzRUdlBrMjV6c2w5dmV6SUJkY0g0a2EzVFlPQTBxbDZFRzQiLCJ0eXAiOiJKV1QifQ.eyJhdWQiOiJkNjBiYjM1Yy05MGZkLTQ4ZTktOGVlNy03OTZlNGJlYThhOTMiLCJpc3MiOiJodHRwczovL2xvZ2luLnN0Zy5kcm9nYXJhaWEuY29tLmJyLzJhYWU2NmM0LTg0N2QtNDc4Yy05M2E4LTdmNzc5YmNkODM5Ny92Mi4wLyIsImV4cCI6MTc1ODk3Njg1OCwibmJmIjoxNzU4ODkwNDU4LCJzdWIiOiJhZWY5YzhhMS0xOWVmLTQ1MTMtYWEzNC1kZjZjYWNhNTMzYTkiLCJleHRlbnNpb25faWRMZWdhY3kiOiIxNTcwODYxMjMwIiwiZXh0ZW5zaW9uX2lkTWFnZW50byI6IjQwMDk4NDc0IiwiZXh0ZW5zaW9uX2lkTXNDdXN0b21lciI6IjYyNzE2OGY3OGUwZTA0MDAwMTNhMTUwMyIsImV4dGVuc2lvbl9hY2NvdW50Q29uZmlybWVkIjp0cnVlLCJleHRlbnNpb25fQ1BGIjoiMDY4NzQ2NTMzODUiLCJleHRlbnNpb25fYWNjb3VudEJsb2NrZWRCeVNlY3VyaXR5VGVhbSI6ZmFsc2UsImlkcCI6ImxvY2FsIiwidGlkIjoiMmFhZTY2YzQtODQ3ZC00NzhjLTkzYTgtN2Y3NzliY2Q4Mzk3IiwidGZwIjoiQjJDXzFBX1NpZ25pbiIsIm5vbmNlIjoiZGVmYXVsdE5vbmNlIiwiYXpwIjoiZDYwYmIzNWMtOTBmZC00OGU5LThlZTctNzk2ZTRiZWE4YTkzIiwidmVyIjoiMS4wIiwiaWF0IjoxNzU4ODkwNDU4fQ.dohNW3bkPIp2zZ5P6OdOkvUS0eyd-R1cruCnVBpg-uuMM2UADkJFs0YlyDdIttl0Oe_Ta24uPdIngwZt9MjmVKD9tJT0ToDs9nriCexWYi9DCHhEO-5cx-FFRttRZ82PDdzgBhQYrLCN_524h3puOGE62LsLLxqjcw49jSJXHZvuFWUe-I2dJXjrk7uU1T9RTiqMxgN_XJhFvU-yODYUN4uQOisp16-Un6iCEw1zgDCTTAuS--8L4wUJCvL7PtzXqk0M6Mqk7ngPd3yq20MnMZ5eTfmNZWwEOIbd-yy6XGxR5PjP4pY7cmyKHZ_Nap-QGmoQEAtvt8b7rkmBKVBhkg';

async function testToken(token, description) {
  console.log(`\n🧪 ${description}`);
  console.log('=' .repeat(60));
  
  try {
    const response = await axios.post(BASE_URL, {
      query: QUERY
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('✅ Status:', response.status);
    console.log('📊 CPF retornado:', response.data.data?.me?.cpf || 'N/A');
    console.log('📊 Response:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.log('❌ Erro:', error.response?.status || error.message);
    if (error.response?.data) {
      console.log('📊 Error Response:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

async function runTest() {
  console.log('🚀 Testando interceptação de JWT...\n');
  
  // Teste com token válido
  await testToken(VALID_TOKEN, 'Token Válido (deve retornar CPF: 06874653385)');
  
  // Teste sem token
  await testToken('', 'Sem Token (deve retornar CPF padrão: 123.456.789-10)');
  
  console.log('\n🏁 Teste concluído!');
}

runTest().catch(console.error);
