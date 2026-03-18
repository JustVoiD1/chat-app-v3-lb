import http from "http"
import net from "net"
const servers = [
  { host: "localhost", port: 8080 },
  { host: "localhost", port: 8081 },
];

let serverIndex = 0;
let connectionCount = 0;
// max number of join per server before toggling the server
const MAX_FOR_TOGGLE = 1;

const server = http.createServer();

server.on("upgrade", (req, clientSocket, head) => {

  const target = servers[serverIndex];
  if(!target) return;

  const backendSocket = net.connect(target.port, target.host, () => {

    backendSocket.write(
      `GET ${req.url} HTTP/1.1\r\n` +
      Object.entries(req.headers)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\r\n") +
      "\r\n\r\n"
    );

    backendSocket.write(head);

    clientSocket.pipe(backendSocket);
    backendSocket.pipe(clientSocket);
  });

  connectionCount++;

  if (connectionCount >= MAX_FOR_TOGGLE) {
    connectionCount = 0;
    serverIndex = (serverIndex + 1) % servers.length;
  }

  backendSocket.on("error", () => clientSocket.destroy());
});

server.listen(8000, () => {
  console.log("Load balancer running on ws://localhost:8000");
});