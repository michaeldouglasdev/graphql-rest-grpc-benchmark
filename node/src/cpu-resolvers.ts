// Resolvers CPU-intensivos para testes de performance
export const cpuResolvers = {
  Query: {
    // 1. Cálculo de Fibonacci (recursivo - CPU intensivo)
    fibonacci: async (_: any, { n }: { n: number }) => {
      if (n < 0) throw new Error("Fibonacci não aceita números negativos");
      if (n > 40) throw new Error("Número muito alto para Fibonacci recursivo");

      const fib = (num: number): number => {
        if (num <= 1) return num;
        return fib(num - 1) + fib(num - 2);
      };

      return {
        input: n,
        result: fib(n),
        type: "recursive",
      };
    },

    // 2. Geração de números primos (CPU + memória)
    primeNumbers: async (_: any, { limit }: { limit: number }) => {
      if (limit > 10000)
        throw new Error("Limite muito alto para geração de primos");

      const primes: number[] = [];
      const isPrime = (num: number): boolean => {
        if (num < 2) return false;
        for (let i = 2; i <= Math.sqrt(num); i++) {
          if (num % i === 0) return false;
        }
        return true;
      };

      for (let i = 2; i <= limit; i++) {
        if (isPrime(i)) {
          primes.push(i);
        }
      }

      return {
        limit,
        count: primes.length,
        primes: primes.slice(-10), // Retornar apenas os últimos 10
        type: "sieve",
      };
    },

    // 3. Multiplicação de matrizes (CPU + memória intensivo)
    matrixMultiplication: async (_: any, { size }: { size: number }) => {
      if (size > 100) throw new Error("Tamanho de matriz muito grande");

      // Gerar matrizes aleatórias
      const generateMatrix = (rows: number, cols: number) => {
        return Array(rows)
          .fill(null)
          .map(() =>
            Array(cols)
              .fill(null)
              .map(() => Math.random() * 100)
          );
      };

      const matrixA = generateMatrix(size, size);
      const matrixB = generateMatrix(size, size);
      const result = Array(size)
        .fill(null)
        .map(() => Array(size).fill(0));

      // Multiplicação de matrizes
      for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
          for (let k = 0; k < size; k++) {
            result[i][j] += matrixA[i][k] * matrixB[k][j];
          }
        }
      }

      return {
        size,
        matrixA: matrixA.slice(0, 3).map((row) => row.slice(0, 3)), // Primeiros 3x3
        matrixB: matrixB.slice(0, 3).map((row) => row.slice(0, 3)), // Primeiros 3x3
        result: result.slice(0, 3).map((row) => row.slice(0, 3)), // Primeiros 3x3
        type: "matrix",
      };
    },

    // 4. Processamento CPU intensivo com loops
    cpuIntensive: async (_: any, { iterations }: { iterations: number }) => {
      if (iterations > 1000000) throw new Error("Muitas iterações");

      let result = 0;
      const start = Date.now();

      for (let i = 0; i < iterations; i++) {
        result += Math.sqrt(Math.random() * 1000000);
        if (i % 100000 === 0) {
          // Pequena pausa para não bloquear o event loop
          await new Promise((resolve) => setImmediate(resolve));
        }
      }

      const duration = Date.now() - start;

      return {
        iterations,
        result: Math.round(result),
        duration,
        type: "loop",
      };
    },

    // 5. Algoritmo de ordenação (CPU + memória)
    sortArray: async (
      _: any,
      { size, algorithm }: { size: number; algorithm: string }
    ) => {
      if (size > 50000) throw new Error("Array muito grande para ordenação");

      // Gerar array aleatório
      const array = Array(size)
        .fill(null)
        .map(() => Math.floor(Math.random() * 10000));
      const originalArray = [...array];

      const start = Date.now();
      let sortedArray: number[];

      switch (algorithm) {
        case "bubble":
          sortedArray = bubbleSort([...array]);
          break;
        case "quick":
          sortedArray = quickSort([...array]);
          break;
        case "merge":
          sortedArray = mergeSort([...array]);
          break;
        default:
          sortedArray = array.sort((a, b) => a - b);
      }

      const duration = Date.now() - start;

      return {
        size,
        algorithm,
        original: originalArray.slice(0, 10), // Primeiros 10
        sorted: sortedArray.slice(0, 10), // Primeiros 10
        duration,
        type: "sort",
      };
    },

    // 6. Processamento de strings (CPU intensivo)
    stringProcessing: async (
      _: any,
      { text, operations }: { text: string; operations: string[] }
    ) => {
      if (text.length > 100000) throw new Error("Texto muito longo");

      let result = text;
      const operationsPerformed: string[] = [];

      for (const operation of operations) {
        switch (operation) {
          case "reverse":
            result = result.split("").reverse().join("");
            operationsPerformed.push("reverse");
            break;
          case "uppercase":
            result = result.toUpperCase();
            operationsPerformed.push("uppercase");
            break;
          case "lowercase":
            result = result.toLowerCase();
            operationsPerformed.push("lowercase");
            break;
          case "removeSpaces":
            result = result.replace(/\s/g, "");
            operationsPerformed.push("removeSpaces");
            break;
          case "countWords":
            const wordCount = result
              .split(/\s+/)
              .filter((word) => word.length > 0).length;
            operationsPerformed.push(`countWords: ${wordCount}`);
            break;
        }
      }

      return {
        originalLength: text.length,
        resultLength: result.length,
        operationsPerformed,
        result: result.slice(0, 100), // Primeiros 100 caracteres
        type: "string",
      };
    },

    // 7. Simulação de processamento de dados (CPU + I/O simulado)
    dataProcessing: async (_: any, { records }: { records: number }) => {
      if (records > 10000) throw new Error("Muitos registros para processar");

      // Simular dados
      const data = Array(records)
        .fill(null)
        .map((_, i) => ({
          id: i,
          value: Math.random() * 1000,
          category: Math.floor(Math.random() * 10),
          timestamp: Date.now() - Math.random() * 86400000, // Últimas 24h
        }));

      const start = Date.now();

      // Processar dados
      const processed = data.map((record) => ({
        ...record,
        processedValue: Math.sqrt(record.value * Math.PI),
        categoryName: `Category ${record.category}`,
        isRecent: record.timestamp > Date.now() - 3600000, // Última hora
      }));

      // Agrupar por categoria
      const grouped = processed.reduce((acc, record) => {
        const cat = record.category;
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(record);
        return acc;
      }, {} as Record<number, any[]>);

      // Calcular estatísticas
      const stats = {
        total: processed.length,
        recent: processed.filter((r) => r.isRecent).length,
        categories: Object.keys(grouped).length,
        averageValue:
          processed.reduce((sum, r) => sum + r.value, 0) / processed.length,
      };

      const duration = Date.now() - start;

      return {
        records,
        processed: processed.slice(0, 5), // Primeiros 5
        grouped: Object.entries(grouped)
          .slice(0, 3)
          .map(([cat, items]) => ({
            category: cat,
            count: items.length,
          })),
        stats,
        duration,
        type: "data",
      };
    },
  },
};

// Funções auxiliares para algoritmos de ordenação
function bubbleSort(arr: number[]): number[] {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}

function quickSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;

  const pivot = arr[Math.floor(arr.length / 2)];
  const left = arr.filter((x) => x < pivot);
  const middle = arr.filter((x) => x === pivot);
  const right = arr.filter((x) => x > pivot);

  return [...quickSort(left), ...middle, ...quickSort(right)];
}

function mergeSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;

  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));

  return merge(left, right);
}

function merge(left: number[], right: number[]): number[] {
  const result: number[] = [];
  let i = 0,
    j = 0;

  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      result.push(left[i]);
      i++;
    } else {
      result.push(right[j]);
      j++;
    }
  }

  return result.concat(left.slice(i)).concat(right.slice(j));
}
