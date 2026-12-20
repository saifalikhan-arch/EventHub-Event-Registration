
const express = require('express');
const router = express.Router();
const { sql } = require('../db');

// Get all events
router.get('/', async (req, res) => {
    try {
        const result = await sql.query`
            SELECT * FROM Events ORDER BY EventDate
        `;

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get one event by ID
router.get('/:id', async (req, res) => {
    try {
        const result = await sql.query`
            SELECT * FROM Events WHERE EventID = ${req.params.id}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Event not found' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
