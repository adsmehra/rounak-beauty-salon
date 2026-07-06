const express = require('express');
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;
const DATA_FILE = path.join(__dirname, 'appointments.json');

app.use(express.json());
app.use(express.static(__dirname));

// MongoDB Setup
const MONGODB_URI = process.env.MONGODB_URI;
let dbClient = null;
let bookingsCollection = null;

async function initDB() {
    if (MONGODB_URI) {
        try {
            dbClient = new MongoClient(MONGODB_URI);
            await dbClient.connect();
            const db = dbClient.db();
            bookingsCollection = db.collection('bookings');
            console.log("Connected successfully to MongoDB cloud database!");
        } catch (error) {
            console.error("Failed to connect to MongoDB, falling back to local file database:", error);
        }
    } else {
        console.log("No MONGODB_URI provided. Running in local file database mode.");
    }
}

// Local File DB utilities
function readBookings() {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            fs.writeFileSync(DATA_FILE, JSON.stringify([]));
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data || '[]');
    } catch (error) {
        console.error("Error reading data file:", error);
        return [];
    }
}

function saveBookings(bookings) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(bookings, null, 2));
    } catch (error) {
        console.error("Error writing data file:", error);
    }
}

// Unified Async Database Operations
async function getBookedTimesForDate(date) {
    if (bookingsCollection) {
        const bookings = await bookingsCollection.find({ date }).toArray();
        return bookings.map(b => b.time);
    } else {
        const bookings = readBookings();
        return bookings
            .filter(b => b.date === date)
            .map(b => b.time);
    }
}

async function isSlotAlreadyBooked(date, time) {
    if (bookingsCollection) {
        const booking = await bookingsCollection.findOne({ date, time });
        return booking !== null;
    } else {
        const bookings = readBookings();
        return bookings.some(b => b.date === date && b.time === time);
    }
}

async function insertNewBooking(newBooking) {
    if (bookingsCollection) {
        await bookingsCollection.insertOne(newBooking);
    } else {
        const bookings = readBookings();
        bookings.push(newBooking);
        saveBookings(bookings);
    }
}

async function findBookingsByCleanPhone(cleanPhoneSearch) {
    let bookings = [];
    if (bookingsCollection) {
        bookings = await bookingsCollection.find({}).toArray();
    } else {
        bookings = readBookings();
    }
    return bookings.filter(b => {
        const cleanBookingPhone = b.phone.toLowerCase().replace(/[^0-9]/g, '');
        return cleanBookingPhone.includes(cleanPhoneSearch);
    });
}

async function deleteBookingByRefCode(refCode) {
    if (bookingsCollection) {
        const res = await bookingsCollection.deleteOne({ refCode });
        return res.deletedCount > 0;
    } else {
        let bookings = readBookings();
        const bookingExists = bookings.some(b => b.refCode === refCode);
        if (!bookingExists) return false;
        bookings = bookings.filter(b => b.refCode !== refCode);
        saveBookings(bookings);
        return true;
    }
}

// Endpoint: Get booked slots for a specific date
app.get('/api/booked-slots', async (req, res) => {
    const { date } = req.query;
    if (!date) {
        return res.status(400).json({ error: "Date query parameter is required." });
    }

    try {
        const bookedTimes = await getBookedTimesForDate(date);
        res.json({ bookedSlots: bookedTimes });
    } catch (error) {
        console.error("Error fetching booked slots:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// Endpoint: Book a new appointment
app.post('/api/book', async (req, res) => {
    const { name, email, phone, treatmentType, treatment, date, time } = req.body;

    // Validate fields
    if (!name || !email || !phone || !treatmentType || !treatment || !date || !time) {
        return res.status(400).json({ error: "All booking details (name, email, phone, type, treatment, date, time) are required." });
    }

    try {
        // Check if slot is already taken for the given date
        const isSlotTaken = await isSlotAlreadyBooked(date, time);
        if (isSlotTaken) {
            return res.status(400).json({ error: "This time slot has already been booked. Please choose another." });
        }

        // Generate unique reference code
        const randomCode = Math.floor(1000 + Math.random() * 9000);
        const refCode = `RNK-${randomCode}`;

        const newBooking = {
            refCode,
            name,
            email,
            phone,
            treatmentType,
            treatment,
            date,
            time,
            createdAt: new Date().toISOString()
        };

        await insertNewBooking(newBooking);
        res.status(201).json({ success: true, booking: newBooking });
    } catch (error) {
        console.error("Error creating booking:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// Endpoint: Find appointments by phone number
app.get('/api/bookings', async (req, res) => {
    const { phone } = req.query;
    if (!phone) {
        return res.status(400).json({ error: "Phone number query parameter is required." });
    }

    const cleanPhoneSearch = phone.toLowerCase().replace(/[^0-9]/g, '');

    try {
        const matches = await findBookingsByCleanPhone(cleanPhoneSearch);
        res.json(matches);
    } catch (error) {
        console.error("Error searching bookings:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// Endpoint: Cancel an appointment by reference code
app.delete('/api/bookings/:refCode', async (req, res) => {
    const { refCode } = req.params;

    try {
        const deleted = await deleteBookingByRefCode(refCode);
        if (!deleted) {
            return res.status(404).json({ error: "Appointment not found." });
        }
        res.json({ success: true, message: "Appointment cancelled successfully." });
    } catch (error) {
        console.error("Error cancelling booking:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

// Fallback index.html router
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize database connection, then start server
initDB().finally(() => {
    app.listen(PORT, () => {
        console.log(`Rounak Beauty Salon Backend running at http://localhost:${PORT}`);
    });
});
