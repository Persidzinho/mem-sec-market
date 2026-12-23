[System.IO.File]::WriteAllText("$PWD\server.js", @'
const express = require('express');
const jsonServer = require('json-server');
const path = require('path');

const app = express();
const api = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

// API на /api
api.use(middlewares);
api.use('/api', router);

// Статика Angular
app.use(express.static(path.join(__dirname, 'dist/mem-sec-market/browser')));

// Все запросы к /api проксируем на json-server
app.use('/api', api);

// Всё остальное — отдаём index.html (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/mem-sec-market/browser/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
'@, (New-Object System.Text.UTF8Encoding($false)))
