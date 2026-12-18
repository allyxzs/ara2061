import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { assess, demoScenarios, parseScenarios } from "./agua.ts";
import { PAGE } from "./pagina.ts";

function json(res: ServerResponse, code: number, body: unknown): void {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

export function handler(req: IncomingMessage, res: ServerResponse): void {
  const url = req.url ?? "/";
  if (req.method === "GET" && url.startsWith("/api/health")) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end('{"ok":true,"agente":"ara2061","porta":20610}');
  } else if (req.method === "GET" && url.startsWith("/api/demo")) {
    json(res, 200, assess(demoScenarios()));
  } else if (req.method === "POST" && url.startsWith("/api/plan")) {
    let raw = "";
    req.on("data", (c) => { raw += c; if (raw.length > 1_000_000) req.destroy(); });
    req.on("end", () => {
      try {
        json(res, 200, assess(parseScenarios(raw)));
      } catch (e) {
        json(res, 400, { error: e instanceof Error ? e.message : "invalid" });
      }
    });
  } else if (req.method === "GET" && (url === "/" || url.startsWith("/index"))) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(PAGE);
  } else {
    json(res, 404, { error: "not found" });
  }
}

export function serve(port = 20610): void {
  createServer(handler).listen(port, "127.0.0.1", () => {
    console.log(`ARA 2061 Water Futures Planner at http://127.0.0.1:${port}`);
  });
}
