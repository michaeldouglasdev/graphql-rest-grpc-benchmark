#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function showHelp() {
  log('\n🚀 BENCHMARK GRAPHQL vs REST', 'bright');
  log('='.repeat(50), 'blue');
  log('\nComandos disponíveis:', 'cyan');
  log('  npm run benchmark:menu     - Menu interativo de benchmarks');
  log('  npm run benchmark:complete - Benchmark completo (todos os servidores)');
  log('  npm run benchmark:medium   - Benchmark medium (10k usuários)');
  log('  npm run benchmark:quick    - Teste rápido');
  log('  npm run build:golang       - Compilar servidor Go (gqlgen)');
  log('  npm run start:gqlgen       - Iniciar servidor gqlgen');
  log('  npm run test:gqlgen        - Testar servidor gqlgen');
  log('  npm run install:all        - Instalar todas as dependências');
  log('\nEstrutura do projeto:', 'cyan');
  log('  📁 node/     - Servidores Node.js (Apollo, Yoga, Express, etc.)');
  log('  📁 golang/   - Servidor Go (gqlgen)');
  log('  📁 federation/ - Futuro: Apollo Federation');
  log('\nPara mais informações, consulte o README.md', 'yellow');
}

function runCommand(command, args = [], cwd = process.cwd()) {
  return new Promise((resolve, reject) => {
    log(`\n🔄 Executando: ${command} ${args.join(' ')}`, 'cyan');
    
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: true
    });

    child.on('close', (code) => {
      if (code === 0) {
        log(`✅ Comando executado com sucesso!`, 'green');
        resolve();
      } else {
        log(`❌ Comando falhou com código ${code}`, 'red');
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    child.on('error', (error) => {
      log(`❌ Erro ao executar comando: ${error.message}`, 'red');
      reject(error);
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    showHelp();
    return;
  }

  const command = args[0];
  
  try {
    switch (command) {
      case 'menu':
        await runCommand('npm', ['run', 'benchmark:menu'], path.join(__dirname, 'node'));
        break;
        
      case 'complete':
        await runCommand('npm', ['run', 'benchmark:complete'], path.join(__dirname, 'node'));
        break;
        
      case 'medium':
        await runCommand('npm', ['run', 'benchmark:medium'], path.join(__dirname, 'node'));
        break;
        
      case 'quick':
        await runCommand('npm', ['run', 'benchmark:quick'], path.join(__dirname, 'node'));
        break;
        
      case 'build-golang':
        log('\n🔨 Compilando servidor Go (gqlgen)...', 'yellow');
        await runCommand('go', ['build', '-o', 'benchmark', 'server.go'], path.join(__dirname, 'golang', 'graphql'));
        log('✅ Servidor Go compilado com sucesso!', 'green');
        break;
        
      case 'start-gqlgen':
        log('\n🚀 Iniciando servidor gqlgen...', 'yellow');
        await runCommand('./benchmark', [], path.join(__dirname, 'golang', 'graphql'));
        break;
        
      case 'test-gqlgen':
        log('\n🧪 Testando servidor gqlgen...', 'yellow');
        await runCommand('curl', [
          '-X', 'POST',
          'http://localhost:4007/query',
          '-H', 'Content-Type: application/json',
          '-d', '{"query":"{ me { id name email } }"}'
        ]);
        break;
        
      case 'install-all':
        log('\n📦 Instalando todas as dependências...', 'yellow');
        await runCommand('npm', ['install']);
        await runCommand('npm', ['install'], path.join(__dirname, 'node'));
        await runCommand('go', ['mod', 'tidy'], path.join(__dirname, 'golang', 'graphql'));
        log('✅ Todas as dependências instaladas!', 'green');
        break;
        
      default:
        log(`❌ Comando desconhecido: ${command}`, 'red');
        showHelp();
        process.exit(1);
    }
  } catch (error) {
    log(`\n❌ Erro: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Executar apenas se for chamado diretamente
if (require.main === module) {
  main();
}

module.exports = { main, runCommand, showHelp };
