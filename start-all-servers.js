#!/usr/bin/env node

const { spawn } = require('child_process');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

// Configuração dos servidores
const servers = [
  // GraphQL Servers
  { name: 'Apollo', port: 4015, command: 'tsx', args: ['watch', 'node/src/servers/server-apollo.ts'], type: 'graphql' },
  { name: 'Yoga Normal', port: 4001, command: 'tsx', args: ['watch', 'node/src/servers/server.ts'], type: 'graphql' },
  { name: 'Yoga JIT', port: 4002, command: 'tsx', args: ['watch', 'node/src/servers/server-yoga-jit.ts'], type: 'graphql' },
  { name: 'Yoga Cache', port: 4003, command: 'tsx', args: ['watch', 'node/src/servers/server-yoga-cache.ts'], type: 'graphql' },
  { name: 'Yoga Persisted', port: 4004, command: 'tsx', args: ['watch', 'node/src/servers/server-yoga-persisted.ts'], type: 'graphql' },
  { name: 'Yoga JIT Cache', port: 4005, command: 'tsx', args: ['watch', 'node/src/servers/server-yoga-jit-cache.ts'], type: 'graphql' },
  { name: 'Yoga + Fastify', port: 4006, command: 'tsx', args: ['watch', 'node/src/servers/server-yoga-fastify.ts'], type: 'graphql' },
  { name: 'Yoga Bun', port: 4010, command: 'bun', args: ['run', 'node/src/servers/server-yoga-bun.ts'], type: 'graphql' },
  { name: 'Yoga Bun JIT', port: 4011, command: 'bun', args: ['run', 'node/src/servers/server-yoga-bun-jit.ts'], type: 'graphql' },
  { name: 'Yoga Bun Persisted', port: 4012, command: 'bun', args: ['run', 'node/src/servers/server-yoga-bun-persisted.ts'], type: 'graphql' },
  { name: 'Yoga Bun JIT + Persisted', port: 4013, command: 'bun', args: ['run', 'node/src/servers/server-yoga-bun-jit-persisted.ts'], type: 'graphql' },
  { name: 'Yoga Node JIT + Persisted', port: 4014, command: 'tsx', args: ['watch', 'node/src/servers/server-yoga-node-jit-persisted.ts'], type: 'graphql' },
  
  // Go GraphQL Servers
  { name: 'Gqlgen', port: 4015, command: 'go', args: ['run', 'server.go'], type: 'graphql', cwd: 'golang/graphql' },
  { name: 'Gqlgen Persisted', port: 4016, command: 'go', args: ['run', 'server.go'], type: 'graphql', cwd: 'golang/graphql' },
  
  // REST Servers
  { name: 'Express Normal', port: 4020, command: 'tsx', args: ['watch', 'node/src/servers/server-express.ts'], type: 'rest' },
  { name: 'Express Otimizado', port: 4021, command: 'tsx', args: ['watch', 'node/src/servers/server-express-optimized.ts'], type: 'rest' },
  { name: 'Express Super Otimizado', port: 4022, command: 'tsx', args: ['watch', 'node/src/servers/server-express-truly-optimized.ts'], type: 'rest' },
  { name: 'HTTP Nativo', port: 4023, command: 'tsx', args: ['watch', 'node/src/servers/server-http-native.ts'], type: 'rest' },
  { name: 'Fastify', port: 4024, command: 'tsx', args: ['watch', 'node/src/servers/server-fastify.ts'], type: 'rest' },
  { name: 'Gin REST', port: 4025, command: 'go', args: ['run', 'main.go'], type: 'rest', cwd: 'golang/rest' }
];

class ServerManager {
  constructor() {
    this.processes = new Map();
    this.isShuttingDown = false;
    
    // Graceful shutdown
    process.on('SIGINT', () => this.shutdown());
    process.on('SIGTERM', () => this.shutdown());
    process.on('exit', () => this.shutdown());
  }

  async startServer(server) {
    if (this.processes.has(server.name)) {
      console.log(colorize(`⚠️  ${server.name} já está rodando`, 'yellow'));
      return true;
    }

    console.log(colorize(`🚀 Iniciando ${server.name} (${server.type.toUpperCase()}) na porta ${server.port}...`, 'cyan'));

    try {
      const spawnOptions = {
        stdio: 'pipe',
        detached: false,
        env: { 
          ...process.env, 
          PORT: server.port.toString(),
          REST_PORT: server.port.toString()
        }
      };
      
      if (server.cwd) {
        spawnOptions.cwd = server.cwd;
      }
      
      const child = spawn(server.command, server.args, spawnOptions);

      this.processes.set(server.name, { process: child, server });

      // Handle output
      child.stdout?.on('data', (data) => {
        const output = data.toString().trim();
        if (output.includes('running on') || output.includes('rodando em') || output.includes('connect to')) {
          console.log(colorize(`✅ ${server.name} iniciado com sucesso!`, 'green'));
        }
      });

      child.stderr?.on('data', (data) => {
        const error = data.toString().trim();
        if (error && !error.includes('warn')) {
          console.log(colorize(`❌ Erro no ${server.name}: ${error}`, 'red'));
        }
      });

      child.on('exit', (code) => {
        if (!this.isShuttingDown) {
          console.log(colorize(`❌ ${server.name} parou inesperadamente (código: ${code})`, 'red'));
          this.processes.delete(server.name);
        }
      });

      // Wait for server to start
      await this.waitForServer(server.port, 10000);
      return true;

    } catch (error) {
      console.log(colorize(`❌ Erro ao iniciar ${server.name}: ${error.message}`, 'red'));
      return false;
    }
  }

  async startAllServers() {
    console.log(colorize('🎯 INICIANDO TODOS OS SERVIDORES', 'bright'));
    console.log('='.repeat(60));
    console.log(colorize(`📊 Total de servidores: ${servers.length}`, 'blue'));
    console.log(colorize(`🔵 GraphQL: ${servers.filter(s => s.type === 'graphql').length}`, 'blue'));
    console.log(colorize(`🔴 REST: ${servers.filter(s => s.type === 'rest').length}`, 'red'));
    console.log('');

    const results = await Promise.allSettled(
      servers.map(server => this.startServer(server))
    );

    const success = results.filter(r => r.status === 'fulfilled' && r.value).length;
    const failed = results.length - success;

    console.log(colorize('\n📊 RESUMO', 'bright'));
    console.log('='.repeat(40));
    console.log(colorize(`✅ Sucesso: ${success}`, 'green'));
    console.log(colorize(`❌ Falhou: ${failed}`, 'red'));
    console.log(colorize(`📈 Taxa de sucesso: ${((success / results.length) * 100).toFixed(1)}%`, 'cyan'));

    if (success > 0) {
      console.log(colorize('\n🎉 Servidores rodando!', 'green'));
      console.log(colorize('💡 Use Ctrl+C para parar todos os servidores', 'yellow'));
      console.log(colorize('🔧 Execute "npm run benchmark:artillery" para testar', 'cyan'));
    }

    return success;
  }

  async stopServer(serverName) {
    const serverInfo = this.processes.get(serverName);
    if (!serverInfo) {
      console.log(colorize(`⚠️  ${serverName} não está rodando`, 'yellow'));
      return false;
    }

    console.log(colorize(`🛑 Parando ${serverName}...`, 'cyan'));
    serverInfo.process.kill('SIGTERM');
    this.processes.delete(serverName);
    console.log(colorize(`✅ ${serverName} parado`, 'green'));
    return true;
  }

  async stopAllServers() {
    if (this.processes.size === 0) {
      return;
    }

    console.log(colorize('\n🛑 Parando todos os servidores...', 'cyan'));
    
    const stopPromises = Array.from(this.processes.keys()).map(name => 
      this.stopServer(name)
    );

    await Promise.allSettled(stopPromises);
    this.processes.clear();
  }

  async waitForServer(port, timeout) {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      try {
        const { stdout } = await execAsync(`curl -s -o /dev/null -w "%{http_code}" http://localhost:${port} || echo "000"`);
        const statusCode = stdout.trim();
        if (statusCode === '200' || statusCode === '404') {
          return true;
        }
      } catch (error) {
        // Continue waiting
      }
      
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    return false;
  }

  async shutdown() {
    if (this.isShuttingDown) return;
    
    this.isShuttingDown = true;
    console.log(colorize('\n🛑 Encerrando...', 'yellow'));
    await this.stopAllServers();
    process.exit(0);
  }
}

async function main() {
  const manager = new ServerManager();
  
  try {
    await manager.startAllServers();
    
    // Keep the process running
    process.stdin.resume();
    
  } catch (error) {
    console.error(colorize(`❌ Erro geral: ${error.message}`, 'red'));
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { ServerManager };
