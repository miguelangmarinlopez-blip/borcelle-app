require('dotenv').config();
const path = require('path');
const express = require('express');

const { checkConnection } = require('./src/config/db');
const apiRoutes = require('./src/routes/api');
const viewRoutes = require('./src/routes/views');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/api', apiRoutes);
app.use('/', viewRoutes);

// 404 generico
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Pagina no encontrada',
    message: `La ruta ${req.originalUrl} no existe.`,
  });
});

app.listen(PORT, async () => {
  console.log(`\nBorcelle corriendo en http://localhost:${PORT}`);
  const dbOk = await checkConnection();
  if (!dbOk) {
    console.log('  -> MySQL no responde todavia. Levanta MySQL y corre "npm run db:init".');
  } else {
    console.log('  -> Conexion a MySQL OK.');
  }
  console.log(`  -> App: http://localhost:${PORT}\n`);
});
