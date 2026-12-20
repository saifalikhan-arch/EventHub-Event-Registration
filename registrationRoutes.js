
const express = require('express');
const router = express.Router();
const { sql } = require('../db');

// Get all registrations
router.get('/', async (req, res) => {
    try {
        const result = await sql.query`
            SELECT
                R.RegistrationID,
                R.EventID,
                R.Name,
                R.Email,
                R.Mobile,
                R.College,
                R.RegistrationDate,
                R.Status,
                E.EventName
            FROM Registrations R
            INNER JOIN Events E
                ON R.EventID = E.EventID
            ORDER BY R.RegistrationID DESC
        `;

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Register a student for an event
router.post('/', async (req, res) => {
    const { EventID, Name, Email, Mobile, College } = req.body;

    if (!EventID || !Name || !Email || !Mobile || !College) {
        return res.status(400).json({
            message: 'Please fill all registration fields.'
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(Email)) {
        return res.status(400).json({
            message: 'Please enter a valid email address.'
        });
    }

    if (!/^\d{10,15}$/.test(Mobile)) {
        return res.status(400).json({
            message: 'Please enter a valid mobile number.'
        });
    }

    const pool = await sql.connect();

    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        const event = await new sql.Request(transaction)
            .input('EventID', sql.Int, Number(EventID))
            .query(`
                SELECT AvailableSeats
                FROM Events WITH (UPDLOCK, HOLDLOCK)
                WHERE EventID = @EventID
            `);

        if (event.recordset.length === 0) {
            await transaction.rollback();

            return res.status(404).json({
                message: 'Event not found.'
            });
        }

        if (event.recordset[0].AvailableSeats <= 0) {
            await transaction.rollback();

            return res.status(400).json({
                message: 'Sorry, no seats are available.'
            });
        }

        const duplicate = await new sql.Request(transaction)
            .input('EventID', sql.Int, Number(EventID))
            .input('Email', sql.VarChar(150), Email)
            .query(`
                SELECT RegistrationID
                FROM Registrations
                WHERE EventID = @EventID AND Email = @Email
            `);

        if (duplicate.recordset.length > 0) {
            await transaction.rollback();

            return res.status(409).json({
                message: 'You are already registered for this event.'
            });
        }

        const registration = await new sql.Request(transaction)
            .input('EventID', sql.Int, Number(EventID))
            .input('Name', sql.VarChar(100), Name)
            .input('Email', sql.VarChar(150), Email)
            .input('Mobile', sql.VarChar(15), Mobile)
            .input('College', sql.VarChar(150), College)
            .query(`
                INSERT INTO Registrations
                (EventID, Name, Email, Mobile, College)
                OUTPUT INSERTED.RegistrationID
                VALUES
                (@EventID, @Name, @Email, @Mobile, @College)
            `);

        await new sql.Request(transaction)
            .input('EventID', sql.Int, Number(EventID))
            .query(`
                UPDATE Events
                SET AvailableSeats = AvailableSeats - 1
                WHERE EventID = @EventID
            `);

        await transaction.commit();

        res.status(201).json({
            message: 'Registration successful!',
            RegistrationID: registration.recordset[0].RegistrationID
        });

    } catch (error) {
        if (transaction._aborted !== true) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                // Transaction may already be rolled back.
            }
        }

        if (error.number === 2601 || error.number === 2627) {
            return res.status(409).json({
                message: 'You are already registered for this event.'
            });
        }

        res.status(500).json({
            message: 'Registration failed.',
            error: error.message
        });
    }
});


// Cancel a registration
router.delete('/:id', async (req, res) => {
    const registrationID = Number(req.params.id);

    if (!Number.isInteger(registrationID) || registrationID <= 0) {
        return res.status(400).json({
            message: 'Invalid registration ID.'
        });
    }

    const pool = await sql.connect();
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        // Find registration
        const registration = await new sql.Request(transaction)
            .input('RegistrationID', sql.Int, registrationID)
            .query(`
                SELECT EventID, Status
                FROM Registrations WITH (UPDLOCK, HOLDLOCK)
                WHERE RegistrationID = @RegistrationID
            `);

        if (registration.recordset.length === 0) {
            await transaction.rollback();

            return res.status(404).json({
                message: 'Registration not found.'
            });
        }

        const eventID = registration.recordset[0].EventID;
        const status = registration.recordset[0].Status;

        if (status !== 'Registered') {
            await transaction.rollback();

            return res.status(400).json({
                message: 'Registration is already cancelled.'
            });
        }

        // Update registration status
        await new sql.Request(transaction)
            .input('RegistrationID', sql.Int, registrationID)
            .query(`
                UPDATE Registrations
                SET Status = 'Cancelled'
                WHERE RegistrationID = @RegistrationID
            `);

        // Restore available seat
        await new sql.Request(transaction)
            .input('EventID', sql.Int, eventID)
            .query(`
                UPDATE Events
                SET AvailableSeats = AvailableSeats + 1
                WHERE EventID = @EventID
            `);

        await transaction.commit();

        res.json({
            message: 'Registration cancelled successfully!'
        });

    } catch (error) {
        try {
            await transaction.rollback();
        } catch (rollbackError) {
            // Transaction may already be rolled back.
        }

        res.status(500).json({
            message: 'Cancellation failed.',
            error: error.message
        });
    }
});

module.exports = router;
