import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { URL } from "url";
import {
  ADDRESS,
  ME,
  SERVICES,
  CATEGORIES,
  FEATURED_PRODUCTS,
  OFFER_SECTIONS,
} from "../data";

// Simulate database/API calls with realistic delays
const simulateDatabaseCall = (delay: number = 1): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, delay));
};

// Route handler
async function handleRequest(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  const pathname = url.pathname;

  // Set common headers
  res.setHeader("Content-Type", "application/json");
  //res.setHeader("Cache-Control", "public, max-age=300");
  /*res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");*/

  try {
    // Route handling
    switch (pathname) {
      case "/me":
        // Simulate database query
        //await simulateDatabaseCall(1);
        res.statusCode = 200;
        res.end(JSON.stringify(ME));
        break;

      case "/me-with-address":
        // Simulate database queries (user + address)
        //await simulateDatabaseCall(2);
        const response = {
          ...ME,
          address: ADDRESS,
        };
        res.statusCode = 200;
        res.end(JSON.stringify(response));
        break;

      case "/services":
        // Simulate database query
        //await simulateDatabaseCall(1);
        res.statusCode = 200;
        res.end(JSON.stringify(SERVICES));
        break;

      case "/categories":
        // Simulate database query
        //await simulateDatabaseCall(1);
        res.statusCode = 200;
        res.end(JSON.stringify(CATEGORIES));
        break;

      case "/featured-products":
        // Simulate database query
        //await simulateDatabaseCall(1);
        res.statusCode = 200;
        res.end(JSON.stringify(FEATURED_PRODUCTS));
        break;

      case "/offers":
        // Simulate database query
        //await simulateDatabaseCall(1);
        res.statusCode = 200;
        res.end(JSON.stringify(OFFER_SECTIONS));
        break;

      case "/health":
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            status: "ok",
            timestamp: new Date().toISOString(),
          })
        );
        break;

      default:
        res.statusCode = 404;
        res.end(JSON.stringify({ error: "Not Found" }));
        break;
    }
  } catch (error) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: "Internal Server Error" }));
  }
}

// Create HTTP server
const server = createServer(handleRequest);

// Error handling
server.on("error", (err: Error) => {
  console.error("Server error:", err);
});

// Start server
const port = 4023;
server.listen(port, () => {
  console.log(`Native HTTP server running on http://localhost:${port}`);
  console.log("Available endpoints:");
  console.log("  GET /me");
  console.log("  GET /me-with-address");
  console.log("  GET /services");
  console.log("  GET /categories");
  console.log("  GET /featured-products");
  console.log("  GET /offers");
  console.log("  GET /health");
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received, shutting down gracefully");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});
