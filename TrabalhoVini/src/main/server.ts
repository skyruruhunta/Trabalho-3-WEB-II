import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { router } from '../interface/routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(router);

app.get('/', (req, res) => {
  res.send('API de enquetes rodando e usando Clean Architecture & DDD');
});

app.listen(PORT, () => {
  console.log(`Servidor rodando no http://localhost:${PORT}`);
});