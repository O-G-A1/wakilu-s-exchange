const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const submit = require("./api/submit");

const port = Number(process.env.PORT) || 3000;
const publicDirectory = path.join(__dirname, "public");

const publicFiles = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/success": ["success.html", "text/html; charset=utf-8"],
  "/success.html": ["success.html", "text/html; charset=utf-8"],
  "/success.js": ["success.js", "text/javascript; charset=utf-8"],
  "/qrcode-generator.js": ["qrcode-generator.js", "text/javascript; charset=utf-8"],
  "/styles.css": ["styles.css", "text/css; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/gears.svg": ["gears.svg", "image/svg+xml"],
};

const server = http.createServer((request, response) => {
  const url = new URL(
    request.url,
    `http://${request.headers.host || "localhost"}`,
  );

  if (url.pathname === "/api/submit") {
    if (request.method !== "POST") {
      response.writeHead(405, {
        Allow: "POST",
        "Content-Type": "application/json; charset=utf-8",
      });
      response.end(JSON.stringify({ error: "Method not allowed." }));
      return;
    }

    let requestBody = "";
    let bodySize = 0;
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      bodySize += Buffer.byteLength(chunk);
      if (bodySize <= 8192) requestBody += chunk;
    });
    request.on("end", async () => {
      if (bodySize > 8192) {
        response.writeHead(413, {
          "Content-Type": "application/json; charset=utf-8",
        });
        response.end(JSON.stringify({ error: "Submission is too large." }));
        return;
      }

      let body;
      try {
        body = JSON.parse(requestBody);
      } catch {
        response.writeHead(400, {
          "Content-Type": "application/json; charset=utf-8",
        });
        response.end(JSON.stringify({ error: "Invalid request body." }));
        return;
      }

      const apiResponse = {
        setHeader(name, value) {
          response.setHeader(name, value);
          return this;
        },
        status(statusCode) {
          response.statusCode = statusCode;
          return this;
        },
        json(payload) {
          response.setHeader(
            "Content-Type",
            "application/json; charset=utf-8",
          );
          response.end(JSON.stringify(payload));
          return this;
        },
      };

      try {
        await submit({ method: request.method, body }, apiResponse);
      } catch (error) {
        console.error("Local submission handler failed:", error);
        if (!response.headersSent) {
          response.writeHead(500, {
            "Content-Type": "application/json; charset=utf-8",
          });
          response.end(
            JSON.stringify({ error: "The submission could not be processed." }),
          );
        }
      }
    });
    return;
  }

  if (request.method === "GET") {
    const [fileName, contentType] =
      publicFiles[url.pathname] || publicFiles["/"];
    fs.readFile(path.join(publicDirectory, fileName), (error, content) => {
      if (error) {
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("The page could not be loaded.");
        return;
      }

      response.writeHead(200, {
        "Content-Type": contentType,
        "Content-Security-Policy":
          "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
        "X-Frame-Options": "DENY",
      });
      response.end(content);
    });
    return;
  }

  response.writeHead(404, {
    "Content-Type": "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  response.end("Not found.");
});

server.listen(port, () => {
  console.log(`Referral form running at http://localhost:${port}`);
});
