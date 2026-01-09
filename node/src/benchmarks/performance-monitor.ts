import { performance, PerformanceObserver } from "perf_hooks";
import { EventEmitter } from "events";

interface PerformanceMetrics {
  timestamp: number;
  cpu: {
    user: number;
    system: number;
    total: number;
  };
  memory: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
  };
  gc: {
    duration: number;
    type: string;
  } | null;
}

class PerformanceMonitor extends EventEmitter {
  private metrics: PerformanceMetrics[] = [];
  private startTime: number = 0;
  private startUsage: NodeJS.CpuUsage = { user: 0, system: 0 };
  private observer: PerformanceObserver;
  private interval: NodeJS.Timeout | null = null;

  constructor() {
    super();

    // Monitor de Garbage Collection
    this.observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        if (entry.entryType === "gc") {
          this.emit("gc", {
            duration: entry.duration,
            type: entry.name,
          });
        }
      });
    });

    this.observer.observe({ entryTypes: ["gc"] });
  }

  start() {
    console.log("🔍 Iniciando monitoramento de performance...");

    this.startTime = performance.now();
    this.startUsage = process.cpuUsage();
    this.metrics = [];

    // Coleta métricas a cada 100ms
    this.interval = setInterval(() => {
      this.collectMetrics();
    }, 100);

    this.emit("started");
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }

    console.log("🛑 Monitoramento de performance parado");
    this.emit("stopped");

    return this.generateReport();
  }

  private collectMetrics() {
    const currentUsage = process.cpuUsage(this.startUsage);
    const memUsage = process.memoryUsage();

    const metric: PerformanceMetrics = {
      timestamp: performance.now() - this.startTime,
      cpu: {
        user: currentUsage.user / 1000, // Convert to ms
        system: currentUsage.system / 1000,
        total: (currentUsage.user + currentUsage.system) / 1000,
      },
      memory: {
        rss: memUsage.rss / 1024 / 1024, // Convert to MB
        heapTotal: memUsage.heapTotal / 1024 / 1024,
        heapUsed: memUsage.heapUsed / 1024 / 1024,
        external: memUsage.external / 1024 / 1024,
      },
      gc: null,
    };

    this.metrics.push(metric);
    this.emit("metrics", metric);
  }

  public generateReport() {
    if (this.metrics.length === 0) {
      return null;
    }

    const cpuUsage = this.metrics.map((m) => m.cpu.total);
    const memoryUsage = this.metrics.map((m) => m.memory.heapUsed);

    const report = {
      duration: this.metrics[this.metrics.length - 1].timestamp,
      samples: this.metrics.length,
      cpu: {
        average: cpuUsage.reduce((a, b) => a + b, 0) / cpuUsage.length,
        min: Math.min(...cpuUsage),
        max: Math.max(...cpuUsage),
        p50: this.percentile(cpuUsage, 50),
        p90: this.percentile(cpuUsage, 90),
        p99: this.percentile(cpuUsage, 99),
      },
      memory: {
        average: memoryUsage.reduce((a, b) => a + b, 0) / memoryUsage.length,
        min: Math.min(...memoryUsage),
        max: Math.max(...memoryUsage),
        p50: this.percentile(memoryUsage, 50),
        p90: this.percentile(memoryUsage, 90),
        p99: this.percentile(memoryUsage, 99),
      },
    };

    return report;
  }

  private percentile(arr: number[], p: number): number {
    const sorted = arr.sort((a, b) => a - b);
    const index = Math.ceil((p / 100) * sorted.length) - 1;
    return sorted[index] || 0;
  }

  destroy() {
    this.stop();
    this.observer.disconnect();
    this.removeAllListeners();
  }
}

// Função para monitorar um endpoint específico
async function monitorEndpoint(
  url: string,
  method: "GET" | "POST",
  body?: string
) {
  const monitor = new PerformanceMonitor();

  return new Promise((resolve) => {
    monitor.on("started", () => {
      console.log(`🚀 Iniciando monitoramento para ${url}`);
    });

    monitor.on("stopped", () => {
      const report = monitor.generateReport();
      if (report) {
        console.log(`\n📊 RELATÓRIO DE PERFORMANCE - ${url}`);
        console.log("=".repeat(60));
        console.log(`⏱️  Duração: ${report.duration.toFixed(2)} ms`);
        console.log(`📊 Amostras: ${report.samples}`);

        console.log(`\n🖥️  CPU (ms):`);
        console.log(`   Média: ${report.cpu.average.toFixed(2)}`);
        console.log(`   Min: ${report.cpu.min.toFixed(2)}`);
        console.log(`   Max: ${report.cpu.max.toFixed(2)}`);
        console.log(`   P50: ${report.cpu.p50.toFixed(2)}`);
        console.log(`   P90: ${report.cpu.p90.toFixed(2)}`);
        console.log(`   P99: ${report.cpu.p99.toFixed(2)}`);

        console.log(`\n💾 MEMÓRIA (MB):`);
        console.log(`   Média: ${report.memory.average.toFixed(2)}`);
        console.log(`   Min: ${report.memory.min.toFixed(2)}`);
        console.log(`   Max: ${report.memory.max.toFixed(2)}`);
        console.log(`   P50: ${report.memory.p50.toFixed(2)}`);
        console.log(`   P90: ${report.memory.p90.toFixed(2)}`);
        console.log(`   P99: ${report.memory.p99.toFixed(2)}`);
      }

      monitor.destroy();
      resolve(report);
    });

    // Inicia monitoramento
    monitor.start();

    // Simula carga por 10 segundos
    setTimeout(() => {
      monitor.stop();
    }, 10000);
  });
}

async function main() {
  console.log("🎯 MONITORAMENTO DE PERFORMANCE - CPU E MEMÓRIA");
  console.log("=".repeat(60));
  console.log("Este script monitora o uso de CPU e memória durante os testes");
  console.log("");

  try {
    // Monitora GraphQL
    console.log("📊 Monitorando GraphQL...");
    await monitorEndpoint("http://localhost:4001/graphql", "POST");

    console.log("\n" + "=".repeat(60) + "\n");

    // Monitora REST
    console.log("📊 Monitorando REST...");
    await monitorEndpoint("http://localhost:4010/me-with-address", "GET");
  } catch (error) {
    console.error("❌ Erro durante monitoramento:", error);
  }
}

if (require.main === module) {
  main();
}

export { PerformanceMonitor, monitorEndpoint };

