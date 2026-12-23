const express = require('express');
const jsonServer = require('json-server');
const path = require('path');

const app = express();
const api = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

// API на /api — router монтируем БЕЗ внутреннего префикса
api.use(middlewares);
api.use(router);

// Сначала API, потом статика, потом SPA
app.use('/api', api);
app.use(express.static(path.join(__dirname, 'dist/mem-sec-market/browser')));

// Всё остальное — index.html (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/mem-sec-market/browser/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
