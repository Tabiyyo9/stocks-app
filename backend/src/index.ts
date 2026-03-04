import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('ControlStock API Running');
});

import materialsRoutes from './routes/materials';
import stocksRoutes from './routes/stocks';
import transactionsRoutes from './routes/transactions';
import authRoutes from './routes/auth';

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionsRoutes);
app.use('/api/materials', materialsRoutes);
app.use('/api/stocks', stocksRoutes);

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

export default app;
