
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db');

const eventRoutes = require('./routes/eventRoutes');
const registrationRoutes = require('./routes/registrationRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('EventHub Backend is Running!');
});

app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);

const PORT = 5000;

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.log('Server could not start.');
    }
}

startServer();
