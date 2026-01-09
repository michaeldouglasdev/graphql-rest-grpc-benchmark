// Script para testar diferentes cenários de JWT
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/graphql';
const QUERY = '{ me { id name cpf email } }';

// Token válido atual
const VALID_TOKEN = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IkFsX3U0VERBVzRUdlBrMjV6c2w5dmV6SUJkY0g0a2EzVFlPQTBxbDZFRzQiLCJ0eXAiOiJKV1QifQ.eyJhdWQiOiJkNjBiYjM1Yy05MGZkLTQ4ZTktOGVlNy03OTZlNGJlYThhOTMiLCJpc3MiOiJodHRwczovL2xvZ2luLnN0Zy5kcm9nYXJhaWEuY29tLmJyLzJhYWU2NmM0LTg0N2QtNDc4Yy05M2E4LTdmNzc5YmNkODM5Ny92Mi4wLyIsImV4cCI6MTc1ODk3Njg1OCwibmJmIjoxNzU4ODkwNDU4LCJzdWIiOiJhZWY5YzhhMS0xOWVmLTQ1MTMtYWEzNC1kZjZjYWNhNTMzYTkiLCJleHRlbnNpb25faWRMZWdhY3kiOiIxNTcwODYxMjMwIiwiZXh0ZW5zaW9uX2lkTWFnZW50byI6IjQwMDk4NDc0IiwiZXh0ZW5zaW9uX2lkTXNDdXN0b21lciI6IjYyNzE2OGY3OGUwZTA0MDAwMTNhMTUwMyIsImV4dGVuc2lvbl9hY2NvdW50Q29uZmlybWVkIjp0cnVlLCJleHRlbnNpb25fQ1BGIjoiMDY4NzQ2NTMzODUiLCJleHRlbnNpb25fYWNjb3VudEJsb2NrZWRCeVNlY3VyaXR5VGVhbSI6ZmFsc2UsImlkcCI6ImxvY2FsIiwidGlkIjoiMmFhZTY2YzQtODQ3ZC00NzhjLTkzYTgtN2Y3NzliY2Q4Mzk3IiwidGZwIjoiQjJDXzFBX1NpZ25pbiIsIm5vbmNlIjoiZGVmYXVsdE5vbmNlIiwiYXpwIjoiZDYwYmIzNWMtOTBmZC00OGU5LThlZTctNzk2ZTRiZWE4YTkzIiwidmVyIjoiMS4wIiwiaWF0IjoxNzU4ODkwNDU4fQ.dohNW3bkPIp2zZ5P6OdOkvUS0eyd-R1cruCnVBpg-uuMM2UADkJFs0YlyDdIttl0Oe_Ta24uPdIngwZt9MjmVKD9tJT0ToDs9nriCexWYi9DCHhEO-5cx-FFRttRZ82PDdzgBhQYrLCN_524h3puOGE62LsLLxqjcw49jSJXHZvuFWUe-I2dJXjrk7uU1T9RTiqMxgN_XJhFvU-yODYUN4uQOisp16-Un6iCEw1zgDCTTAuS--8L4wUJCvL7PtzXqk0M6Mqk7ngPd3yq20MnMZ5eTfmNZWwEOIbd-yy6XGxR5PjP4pY7cmyKHZ_Nap-QGmoQEAtvt8b7rkmBKVBhkg';

// Token com CPF diferente (modificado)
const MODIFIED_CPF_TOKEN = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IkFsX3U0VERBVzRUdlBrMjV6c2w5dmV6SUJkY0g0a2EzVFlPQTBxbDZFRzQiLCJ0eXAiOiJKV1QifQ.eyJhdWQiOiJkNjBiYjM1Yy05MGZkLTQ4ZTktOGVlNy03OTZlNGJlYThhOTMiLCJpc3MiOiJodHRwczovL2xvZ2luLnN0Zy5kcm9nYXJhaWEuY29tLmJyLzJhYWU2NmM0LTg0N2QtNDc4Yy05M2E4LTdmNzc5YmNkODM5Ny92Mi4wLyIsImV4cCI6MTc1ODk3Njg1OCwibmJmIjoxNzU4ODkwNDU4LCJzdWIiOiJhZWY5YzhhMS0xOWVmLTQ1MTMtYWEzNC1kZjZjYWNhNTMzYTkiLCJleHRlbnNpb25faWRMZWdhY3kiOiIxNTcwODYxMjMwIiwiZXh0ZW5zaW9uX2lkTWFnZW50byI6IjQwMDk4NDc0IiwiZXh0ZW5zaW9uX2lkTXNDdXN0b21lciI6IjYyNzE2OGY3OGUwZTA0MDAwMTNhMTUwMyIsImV4dGVuc2lvbl9hY2NvdW50Q29uZmlybWVkIjp0cnVlLCJleHRlbnNpb25fQ1BGIjoiMTIzNDU2Nzg5MDEiLCJleHRlbnNpb25fYWNjb3VudEJsb2NrZWRCeVNlY3VyaXR5VGVhbSI6ZmFsc2UsImlkcCI6ImxvY2FsIiwidGlkIjoiMmFhZTY2YzQtODQ3ZC00NzhjLTkzYTgtN2Y3NzliY2Q4Mzk3IiwidGZwIjoiQjJDXzFBX1NpZ25pbiIsIm5vbmNlIjoiZGVmYXVsdE5vbmNlIiwiYXpwIjoiZDYwYmIzNWMtOTBmZC00OGU5LThlZTctNzk2ZTRiZWE4YTkzIiwidmVyIjoiMS4wIiwiaWF0IjoxNzU4ODkwNDU4fQ.dohNW3bkPIp2zZ5P6OdOkvUS0eyd-R1cruCnVBpg-uuMM2UADkJFs0YlyDdIttl0Oe_Ta24uPdIngwZt9MjmVKD9tJT0ToDs9nriCexWYi9DCHhEO-5cx-FFRttRZ82PDdzgBhQYrLCN_524h3puOGE62LsLLxqjcw49jSJXHZvuFWUe-I2dJXjrk7uU1T9RTiqMxgN_XJhFvU-yODYUN4uQOisp16-Un6iCEw1zgDCTTAuS--8L4wUJCvL7PtzXqk0M6Mqk7ngPd3yq20MnMZ5eTfmNZWwEOIbd-yy6XGxR5PjP4pY7cmyKHZ_Nap-QGmoQEAtvt8b7rkmBKVBhkg';

// Token expirado (modificado exp)
const EXPIRED_TOKEN = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IkFsX3U0VERBVzRUdlBrMjV6c2w5dmV6SUJkY0g0a2EzVFlPQTBxbDZFRzQiLCJ0eXAiOiJKV1QifQ.eyJhdWQiOiJkNjBiYjM1Yy05MGZkLTQ4ZTktOGVlNy03OTZlNGJlYThhOTMiLCJpc3MiOiJodHRwczovL2xvZ2luLnN0Zy5kcm9nYXJhaWEuY29tLmJyLzJhYWU2NmM0LTg0N2QtNDc4Yy05M2E4LTdmNzc5YmNkODM5Ny92Mi4wLyIsImV4cCI6MTU4ODkwNDU4LCJubmJmIjoxNzU4ODkwNDU4LCJzdWIiOiJhZWY5YzhhMS0xOWVmLTQ1MTMtYWEzNC1kZjZjYWNhNTMzYTkiLCJleHRlbnNpb25faWRMZWdhY3kiOiIxNTcwODYxMjMwIiwiZXh0ZW5zaW9uX2lkTWFnZW50byI6IjQwMDk4NDc0IiwiZXh0ZW5zaW9uX2lkTXNDdXN0b21lciI6IjYyNzE2OGY3OGUwZTA0MDAwMTNhMTUwMyIsImV4dGVuc2lvbl9hY2NvdW50Q29uZmlybWVkIjp0cnVlLCJleHRlbnNpb25fQ1BGIjoiMDY4NzQ2NTMzODUiLCJleHRlbnNpb25fYWNjb3VudEJsb2NrZWRCeVNlY3VyaXR5VGVhbSI6ZmFsc2UsImlkcCI6ImxvY2FsIiwidGlkIjoiMmFhZTY2YzQtODQ3ZC00NzhjLTkzYTgtN2Y3NzliY2Q4Mzk3IiwidGZwIjoiQjJDXzFBX1NpZ25pbiIsIm5vbmNlIjoiZGVmYXVsdE5vbmNlIiwiYXpwIjoiZDYwYmIzNWMtOTBmZC00OGU5LThlZTctNzk2ZTRiZWE4YTkzIiwidmVyIjoiMS4wIiwiaWF0IjoxNzU4ODkwNDU4fQ.dohNW3bkPIp2zZ5P6OdOkvUS0eyd-R1cruCnVBpg-uuMM2UADkJFs0YlyDdIttl0Oe_Ta24uPdIngwZt9MjmVKD9tJT0ToDs9nriCexWYi9DCHhEO-5cx-FFRttRZ82PDdzgBhQYrLCN_524h3puOGE62LsLLxqjcw49jSJXHZvuFWUe-I2dJXjrk7uU1T9RTiqMxgN_XJhFvU-yODYUN4uQOisp16-Un6iCEw1zgDCTTAuS--8L4wUJCvL7PtzXqk0M6Mqk7ngPd3yq20MnMZ5eTfmNZWwEOIbd-yy6XGxR5PjP4pY7cmyKHZ_Nap-QGmoQEAtvt8b7rkmBKVBhkg';

// Token com assinatura inválida
const INVALID_SIGNATURE_TOKEN = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IkFsX3U0VERBVzRUdlBrMjV6c2w5dmV6SUJkY0g0a2EzVFlPQTBxbDZFRzQiLCJ0eXAiOiJKV1QifQ.eyJhdWQiOiJkNjBiYjM1Yy05MGZkLTQ4ZTktOGVlNy03OTZlNGJlYThhOTMiLCJpc3MiOiJodHRwczovL2xvZ2luLnN0Zy5kcm9nYXJhaWEuY29tLmJyLzJhYWU2NmM0LTg0N2QtNDc4Yy05M2E4LTdmNzc5YmNkODM5Ny92Mi4wLyIsImV4cCI6MTc1ODk3Njg1OCwibmJmIjoxNzU4ODkwNDU4LCJzdWIiOiJhZWY5YzhhMS0xOWVmLTQ1MTMtYWEzNC1kZjZjYWNhNTMzYTkiLCJleHRlbnNpb25faWRMZWdhY3kiOiIxNTcwODYxMjMwIiwiZXh0ZW5zaW9uX2lkTWFnZW50byI6IjQwMDk4NDc0IiwiZXh0ZW5zaW9uX2lkTXNDdXN0b21lciI6IjYyNzE2OGY3OGUwZTA0MDAwMTNhMTUwMyIsImV4dGVuc2lvbl9hY2NvdW50Q29uZmlybWVkIjp0cnVlLCJleHRlbnNpb25fQ1BGIjoiMDY4NzQ2NTMzODUiLCJleHRlbnNpb25fYWNjb3VudEJsb2NrZWRCeVNlY3VyaXR5VGVhbSI6ZmFsc2UsImlkcCI6ImxvY2FsIiwidGlkIjoiMmFhZTY2YzQtODQ3ZC00NzhjLTkzYTgtN2Y3NzliY2Q4Mzk3IiwidGZwIjoiQjJDXzFBX1NpZ25pbiIsIm5vbmNlIjoiZGVmYXVsdE5vbmNlIiwiYXpwIjoiZDYwYmIzNWMtOTBmZC00OGU5LThlZTctNzk2ZTRiZWE4YTkzIiwidmVyIjoiMS4wIiwiaWF0IjoxNzU4ODkwNDU4fQ.INVALID_SIGNATURE_HERE';

async function testScenario(name, token) {
  console.log(`\n🧪 Testando: ${name}`);
  console.log('=' .repeat(50));
  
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
    console.log('📊 Response:', JSON.stringify(response.data, null, 2));
    
    // Verificar se o CPF foi interceptado
    if (response.data.data?.me?.cpf) {
      console.log(`🔍 CPF retornado: ${response.data.data.me.cpf}`);
    }
    
  } catch (error) {
    console.log('❌ Erro:', error.response?.status || error.message);
    if (error.response?.data) {
      console.log('📊 Error Response:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

async function runTests() {
  console.log('🚀 Iniciando testes de JWT...\n');
  
  // Teste 1: Token válido
  await testScenario('Token Válido', VALID_TOKEN);
  
  // Teste 2: Token com CPF modificado
  await testScenario('Token com CPF Modificado', MODIFIED_CPF_TOKEN);
  
  // Teste 3: Token expirado
  await testScenario('Token Expirado', EXPIRED_TOKEN);
  
  // Teste 4: Token com assinatura inválida
  await testScenario('Token com Assinatura Inválida', INVALID_SIGNATURE_TOKEN);
  
  // Teste 5: Sem token
  await testScenario('Sem Token', '');
  
  console.log('\n🏁 Testes concluídos!');
}

runTests().catch(console.error);
