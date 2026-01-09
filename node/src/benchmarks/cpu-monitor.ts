import { performance } from "perf_hooks";
import { EventEmitter } from "events";

export interface CPUUsage {
  user: number;
  system: number;
  total: number;
  percentage: number;
}

export interface MemoryUsage {
  rss: number;
  heapTotal: number;
  heapUsed: number;
  external: number;
  arrayBuffers: number;
}

export interface GarbageCollectionStats {
  major: number;
  minor: number;
  total: number;
}

export interface CPUBenchmarkResult {
  server: string;
  query: string;
  duration: number;
  requests: number;
  rps: number;
  cpuUsage: CPUUsage;
  memoryUsage: MemoryUsage;
  gcStats: GarbageCollectionStats;
  efficiency: number; // RPS per CPU percentage
}

export class CPUMonitor extends EventEmitter {
  private isMonitoring = false;
  private startTime = 0;
  private startCpuUsage = { user: 0, system: 0 };
  private startMemoryUsage: NodeJS.MemoryUsage = {} as NodeJS.MemoryUsage;
  private gcStats = { major: 0, minor: 0, total: 0 };
  private intervalId: NodeJS.Timeout | null = null;
  private samples: Array<{
    cpu: CPUUsage;
    memory: MemoryUsage;
    timestamp: number;
  }> = [];

  constructor(private sampleInterval = 100) {
    super();
  }

  start(): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.startTime = performance.now();
    this.startCpuUsage = process.cpuUsage();
    this.startMemoryUsage = process.memoryUsage();
    this.samples = [];

    // Configurar monitoramento de GC
    if (global.gc) {
      const originalGC = global.gc;
      global.gc = (...args: any[]) => {
        this.gcStats.total++;
        if (args.length > 0) {
          this.gcStats.major++;
        } else {
          this.gcStats.minor++;
        }
        return originalGC.apply(global, args);
      };
    }

    // Coletar amostras periodicamente
    this.intervalId = setInterval(() => {
      this.collectSample();
    }, this.sampleInterval);

    this.emit("start");
  }

  stop(): CPUBenchmarkResult {
    if (!this.isMonitoring) {
      throw new Error("Monitor not started");
    }

    this.isMonitoring = false;
    const endTime = performance.now();
    const endCpuUsage = process.cpuUsage(this.startCpuUsage);
    const endMemoryUsage = process.memoryUsage();

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    const duration = endTime - this.startTime;
    const totalCpuTime = (endCpuUsage.user + endCpuUsage.system) / 1000; // Convert to milliseconds
    const cpuPercentage = (totalCpuTime / duration) * 100;

    const result: CPUBenchmarkResult = {
      server: "",
      query: "",
      duration,
      requests: 0,
      rps: 0,
      cpuUsage: {
        user: endCpuUsage.user / 1000,
        system: endCpuUsage.system / 1000,
        total: totalCpuTime,
        percentage: cpuPercentage,
      },
      memoryUsage: {
        rss: endMemoryUsage.rss,
        heapTotal: endMemoryUsage.heapTotal,
        heapUsed: endMemoryUsage.heapUsed,
        external: endMemoryUsage.external,
        arrayBuffers: endMemoryUsage.arrayBuffers,
      },
      gcStats: { ...this.gcStats },
      efficiency: 0,
    };

    this.emit("stop", result);
    return result;
  }

  private collectSample(): void {
    if (!this.isMonitoring) return;

    const currentCpuUsage = process.cpuUsage();
    const currentMemoryUsage = process.memoryUsage();
    const timestamp = performance.now();

    // Calcular CPU usage desde o início
    const elapsedCpuTime =
      (currentCpuUsage.user + currentCpuUsage.system) / 1000;
    const elapsedTime = timestamp - this.startTime;
    const cpuPercentage = (elapsedCpuTime / elapsedTime) * 100;

    const sample = {
      cpu: {
        user: currentCpuUsage.user / 1000,
        system: currentCpuUsage.system / 1000,
        total: elapsedCpuTime,
        percentage: cpuPercentage,
      },
      memory: {
        rss: currentMemoryUsage.rss,
        heapTotal: currentMemoryUsage.heapTotal,
        heapUsed: currentMemoryUsage.heapUsed,
        external: currentMemoryUsage.external,
        arrayBuffers: currentMemoryUsage.arrayBuffers,
      },
      timestamp,
    };

    this.samples.push(sample);
    this.emit("sample", sample);
  }

  getAverageCPUUsage(): CPUUsage {
    if (this.samples.length === 0) {
      return { user: 0, system: 0, total: 0, percentage: 0 };
    }

    const avgCpu = this.samples.reduce(
      (acc, sample) => ({
        user: acc.user + sample.cpu.user,
        system: acc.system + sample.cpu.system,
        total: acc.total + sample.cpu.total,
        percentage: acc.percentage + sample.cpu.percentage,
      }),
      { user: 0, system: 0, total: 0, percentage: 0 }
    );

    const count = this.samples.length;
    return {
      user: avgCpu.user / count,
      system: avgCpu.system / count,
      total: avgCpu.total / count,
      percentage: avgCpu.percentage / count,
    };
  }

  getPeakCPUUsage(): CPUUsage {
    if (this.samples.length === 0) {
      return { user: 0, system: 0, total: 0, percentage: 0 };
    }

    return this.samples.reduce(
      (peak, sample) => ({
        user: Math.max(peak.user, sample.cpu.user),
        system: Math.max(peak.system, sample.cpu.system),
        total: Math.max(peak.total, sample.cpu.total),
        percentage: Math.max(peak.percentage, sample.cpu.percentage),
      }),
      { user: 0, system: 0, total: 0, percentage: 0 }
    );
  }

  getMemoryGrowth(): number {
    if (this.samples.length < 2) return 0;

    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];

    return last.memory.heapUsed - first.memory.heapUsed;
  }

  getSamples(): Array<{
    cpu: CPUUsage;
    memory: MemoryUsage;
    timestamp: number;
  }> {
    return [...this.samples];
  }

  reset(): void {
    this.samples = [];
    this.gcStats = { major: 0, minor: 0, total: 0 };
  }
}

// Função utilitária para formatar bytes
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// Função utilitária para formatar tempo
export function formatTime(ms: number): string {
  if (ms < 1000) return `${ms.toFixed(2)}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`;
  return `${(ms / 60000).toFixed(2)}m`;
}

// Função para gerar relatório de CPU
export function generateCPUReport(results: CPUBenchmarkResult[]): string {
  let report = "\n🧮 RELATÓRIO DE PERFORMANCE DE CPU\n";
  report += "=".repeat(60) + "\n\n";

  results.forEach((result, index) => {
    report += `${index + 1}. ${result.server}\n`;
    report += `   Query: ${result.query}\n`;
    report += `   Duração: ${formatTime(result.duration)}\n`;
    report += `   Requests: ${result.requests.toLocaleString()}\n`;
    report += `   RPS: ${result.rps.toFixed(2)}\n`;
    report += `   CPU Usage: ${result.cpuUsage.percentage.toFixed(2)}%\n`;
    report += `   CPU User: ${result.cpuUsage.user.toFixed(2)}ms\n`;
    report += `   CPU System: ${result.cpuUsage.system.toFixed(2)}ms\n`;
    report += `   Memória Heap: ${formatBytes(result.memoryUsage.heapUsed)}\n`;
    report += `   Memória Total: ${formatBytes(
      result.memoryUsage.heapTotal
    )}\n`;
    report += `   GC Major: ${result.gcStats.major}\n`;
    report += `   GC Minor: ${result.gcStats.minor}\n`;
    report += `   Eficiência: ${result.efficiency.toFixed(2)} RPS/CPU%\n`;
    report += "\n";
  });

  // Ordenar por eficiência
  const sortedResults = [...results].sort(
    (a, b) => b.efficiency - a.efficiency
  );

  report += "🏆 RANKING POR EFICIÊNCIA (RPS/CPU%):\n";
  report += "-".repeat(40) + "\n";
  sortedResults.forEach((result, index) => {
    report += `${index + 1}. ${result.server}: ${result.efficiency.toFixed(
      2
    )} RPS/CPU%\n`;
  });

  return report;
}
