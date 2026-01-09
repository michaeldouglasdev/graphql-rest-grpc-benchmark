#!/usr/bin/env node

const http = require('http');

async function checkServer(port, path = '/health') {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}${path}`, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          success: true,
          statusCode: res.statusCode,
          data: data.substring(0, 200)
        });
      });
    });
    
    req.on('error', (error) => {
      resolve({
        success: false,
        error: error.message
      });
    });
    
    req.setTimeout(2000, () => {
      req.destroy();
      resolve({
        success: false,
        error: 'Timeout'
      });
    });
  });
}

async function testGraphQL(port) {
  return new Promise((resolve) => {
    const postData = JSON.stringify({
      query: 'query { me { id name } }'
    });
    
    const options = {
      hostname: 'localhost',
      port: port,
      path: '/graphql',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          success: res.statusCode === 200,
          statusCode: res.statusCode,
          data: data.substring(0, 200)
        });
      });
    });
    
    req.on('error', (error) => {
      resolve({
        success: false,
        error: error.message
      });
    });
    
    req.write(postData);
    req.end();
  });
}

async function main() {
  console.log('🔍 VERIFICANDO STATUS DOS SERVIDORES');
  console.log('='.repeat(50));
  
  const servers = [
    { name: 'Yoga Normal', port: 4001 },
    { name: 'Yoga JIT', port: 4002 },
    { name: 'Yoga Cache', port: 4003 },
    { name: 'Yoga Persisted', port: 4004 },
    { name: 'Apollo', port: 4007 },
    { name: 'Express', port: 4020 },
    { name: 'Fastify', port: 4024 },
    { name: 'Gin REST', port: 4025 }
  ];
  
  for (const server of servers) {
    console.log(`\n🔍 Testando ${server.name} (porta ${server.port})...`);
    
    // Testar health endpoint
    const health = await checkServer(server.port, '/health');
    if (health.success) {
      console.log(`   ✅ Health OK (${health.statusCode})`);
    } else {
      console.log(`   ❌ Health falhou: ${health.error}`);
    }
    
    // Testar GraphQL endpoint
    const graphql = await testGraphQL(server.port);
    if (graphql.success) {
      console.log(`   ✅ GraphQL OK (${graphql.statusCode})`);
      console.log(`   📄 Response: ${graphql.data}`);
    } else {
      console.log(`   ❌ GraphQL falhou: ${graphql.error}`);
    }
  }
  
  console.log('\n💡 Se todos falharam, execute: npm run start:all');
}

main().catch(console.error);

