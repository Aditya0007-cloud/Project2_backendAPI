const http = require("node:http");
const { createApp } = require("./app");

const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || "127.0.0.1";

const server = http.createServer(createApp());

server.listen(port, host, () => {
  console.log(`Project 2 Backend API running at http://${host}:${port}`);
});
