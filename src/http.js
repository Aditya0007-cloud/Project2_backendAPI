function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload, null, 2);

  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function notFound(res) {
  sendJson(res, 404, {
    error: "Not found",
    message: "The requested endpoint does not exist."
  });
}

function methodNotAllowed(res, allowedMethods) {
  sendJson(res, 405, {
    error: "Method not allowed",
    allowedMethods
  });
}

function readJsonBody(req, options = {}) {
  const maxBytes = options.maxBytes ?? 1_000_000;

  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", chunk => {
      body += chunk;

      if (Buffer.byteLength(body) > maxBytes) {
        reject(new Error("Request body is too large."));
        req.destroy();
      }
    });

    req.on("end", () => {
      if (!body.trim()) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Request body must be valid JSON."));
      }
    });

    req.on("error", reject);
  });
}

module.exports = {
  methodNotAllowed,
  notFound,
  readJsonBody,
  sendJson
};
