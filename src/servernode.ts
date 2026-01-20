import http, { IncomingMessage, ServerResponse } from "node:http";

type Routes = {
  [method: string]: {
    [path: string]: Handler;
  };
};

type Handler = (req: IncomingMessage, res: ServerResponse) => void;

const PORT = 3000;

const sendJson = (res: ServerResponse, status: number, data: unknown) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};

const handlePost = (req: IncomingMessage, res: ServerResponse) => {
  const MAX_BODY_SIZE = 1_000_000;
  let body = "";
  let aborted = false;

  req.on("data", (chunk) => {
    body += chunk;

    if (body.length > MAX_BODY_SIZE) {
      aborted = true;
      res.writeHead(413, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Payload too large" }));
      req.destroy();
    }
  });

  req.on("end", () => {
    if (aborted) return;

    try {
      const parsed = JSON.parse(body);
      sendJson(res, 201, parsed);
    } catch {
      sendJson(res, 400, { error: "Invalid JSON" });
    }
  });
};

const createRouter = () => {
  const routes: Routes = {};

  return {
    get(path: string, handler: Handler) {
      if (!routes["GET"]) routes["GET"] = {};
      routes["GET"][path] = handler;
    },

    post(path: string, handler: Handler) {
      if (!routes["POST"]) routes["POST"] = {};
      routes["POST"][path] = handler;
    },

    handle(req: IncomingMessage, res: ServerResponse) {
      const method = req.method;
      const url = req.url;

      if (!method || !url) {
        sendJson(res, 400, { error: "Invalid request" });
        return;
      }

      const pathname = url.split("?")[0];
      const handler = routes[method]?.[pathname];

      if (!handler) {
        sendJson(res, 404, { error: "Route not found" });
        return;
      }

      handler(req, res);
    },
  };
};

const router = createRouter();

router.get("/health", (req, res) => {
  sendJson(res, 200, { status: "ok" });
});

router.get("/files", (req, res) => {
  sendJson(res, 200, []);
});

router.post("/echo", handlePost);

const server = http.createServer((req, res) => {
  router.handle(req, res);
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
