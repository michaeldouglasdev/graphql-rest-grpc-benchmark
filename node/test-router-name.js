// Teste do nome do Apollo Router
const name = "Apollo Router (Federation)";

console.log('🧪 Testando lógica do nome do Apollo Router:');
console.log(`Nome: "${name}"`);
console.log(`name.includes("Router"): ${name.includes("Router")}`);
console.log(`name.includes("WunderGraph"): ${name.includes("WunderGraph")}`);

const endpoint = 
  name === "Gqlgen" || name === "Gqlgen Persisted" 
    ? "/query" 
    : name.includes("Router") || name.includes("WunderGraph")
    ? ""
    : "/graphql";

console.log(`Endpoint resultante: "${endpoint}"`);
console.log(`URL final: http://localhost:4000${endpoint}`);

