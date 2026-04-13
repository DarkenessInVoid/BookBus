const db = require('../config/db');

exports.createBooking = async (req, res) => {
  try {
    const { user_id, schedule_id, total_amount } = req.body;
    
    if (!user_id || !schedule_id || !total_amount) {
      return res.status(400).json({ error: 'Missing required booking fields.' });
    }

    // Call stored procedure to dynamically generate PNR
    await db.query('CALL generate_pnr(@new_pnr)');
    const [[{ pnr }]] = await db.query('SELECT @new_pnr AS pnr');

    // Create the booking entry. 
    // In a real architecture, we would use transactions here to lock seats simultaneously
    const [bookingResult] = await db.query(
      `INSERT INTO bookings (user_id, pnr, status, total_amount, payable_amount) 
       VALUES (?, ?, 'pending', ?, ?)`,
      [user_id, pnr, total_amount, total_amount] 
    );

    res.status(201).json({ 
      message: 'Booking initialized successfully', 
      booking_id: bookingResult.insertId,
      pnr: pnr
    });
  } catch (err) {
    console.error('Error creating booking', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.getUserBookings = async (req, res) => {
  try {
    const { user_id } = req.params;
    const [rows] = await db.query('SELECT * FROM bookings WHERE user_id = ? ORDER BY booked_at DESC', [user_id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
