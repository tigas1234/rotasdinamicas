import http from "http";
import fs from "fs";
const dbPath = "./users.json";
function readDatabase() {
  try {
    const data = fs.readFileSync(dbPath, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}
function writeDatabase(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}
const server = http.createServer((req, res) => {
  const { method, url } = req;
  res.setHeader("Content-Type", "application/json");
  if (url === "/user" && method === "GET") {
    const users = readDatabase();
    return res.end(JSON.stringify(users));
  }
  if (url.startsWith("/user/") && method === "GET") {
    const id = url.split("/")[2];
    const users = readDatabase();
    const user = users.find((u) => u.id == id);
    if (!user) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ error: "Usuário não encontrado!" }));
    }
    return res.end(JSON.stringify(user));
  }
  if (url === "/user" && method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk.toString()));
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const { name, email } = data;
        if (!name || !email) {
          res.statusCode = 400;
          return res.end(
            JSON.stringify({ error: "Nome e e-mail são obrigatórios!" })
          );
        }
        const users = readDatabase();
        if (users.find((u) => u.email === email)) {
          res.statusCode = 400;
          return res.end(JSON.stringify({ error: "E-mail já cadastrado!" }));
        }
        const newUser = { id: Date.now(), name, email };
        users.push(newUser);
        writeDatabase(users);
        res.statusCode = 201;
        return res.end(JSON.stringify(newUser));
      } catch {
        res.statusCode = 400;
        return res.end(
          JSON.stringify({ error: "JSON inválido no corpo da requisição." })
        );
      }
    });
    return;
  }
  if (url.startsWith("/user/") && method === "PUT") {
    const id = url.split("/")[2];
    let body = "";
    req.on("data", (chunk) => (body += chunk.toString()));
    req.on("end", () => {
      try {
        const { name, email } = JSON.parse(body);
        const users = readDatabase();
        const userIndex = users.findIndex((u) => u.id == id);

        if (userIndex === -1) {
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: "Usuário não encontrado!" }));
        }
        users[userIndex] = { ...users[userIndex], name, email };
        writeDatabase(users);
        res.statusCode = 200;
        return res.end(JSON.stringify(users[userIndex]));
      } catch {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Erro ao atualizar usuário." }));
      }
    });
    return;
  }
  if (url.startsWith("/user/") && method === "DELETE") {
    const id = url.split("/")[2];
    const users = readDatabase();
    const newUsers = users.filter((u) => u.id != id);

    if (users.length === newUsers.length) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ error: "Usuário não encontrado!" }));
    }
    writeDatabase(newUsers);
    res.statusCode = 200;
    return res.end(JSON.stringify({ message: "Usuário removido com sucesso!" }));
  }
  res.statusCode = 404;
  res.end(JSON.stringify({ message: "Rota não encontrada" }));
});
server.listen(3333, () => {
  console.log("🚀 Servidor rodando em http://localhost:3333");
});
