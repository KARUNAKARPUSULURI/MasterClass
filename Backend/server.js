const http = require("http");
const fs = require("fs");

const PORT = 5000;
const DATA_FILE = "data.json";

const readData = () => {
  try {
    const rawData = fs.readFileSync(DATA_FILE);
    return JSON.parse(rawData);
  } catch (error) {
    return [];
  }
};

const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/users") {
    res.writeHead(200);
    res.end(JSON.stringify(readData()));
  } 
  
  else if (req.method === "POST" && req.url === "/users") {
    let body = "";
    req.on("data", chunk => (body += chunk.toString()));
    req.on("end", () => {
      const users = readData();
      const newUser = { id: Date.now(), ...JSON.parse(body) };
      users.push(newUser);
      writeData(users);
      res.writeHead(201);
      res.end(JSON.stringify(newUser));
    });
  } 
  
  else if (req.method === "PUT" && req.url.startsWith("/users/")) {
    const id = req.url.split("/")[2];
    let body = "";
    req.on("data", chunk => (body += chunk.toString()));
    req.on("end", () => {
      const users = readData();
      const index = users.findIndex(user => user.id == id);
      if (index !== -1) {
        users[index] = { ...users[index], ...JSON.parse(body) };
        writeData(users);
        res.writeHead(200);
        res.end(JSON.stringify(users[index]));
      } else {
        res.writeHead(404);
        res.end(JSON.stringify({ message: "User not found" }));
      }
    });
  } 
  
  else if (req.method === "DELETE" && req.url.startsWith("/users/")) {
    const id = req.url.split("/")[2];
    let users = readData();
    const filteredUsers = users.filter(user => user.id != id);
    if (filteredUsers.length < users.length) {
      writeData(filteredUsers);
      res.writeHead(200);
      res.end(JSON.stringify({ message: "User deleted" }));
    } else {
      res.writeHead(404);
      res.end(JSON.stringify({ message: "User not found" }));
    }
  } 
  
  else {
    res.writeHead(404);
    res.end(JSON.stringify({ message: "Route not found" }));
  }
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
