const db = require('../config/db');

exports.searchSchedules = async (req, res) => {
  try {
    const { origin, destination, date } = req.query;
    
    if (!origin || !destination || !date) {
      return res.status(400).json({ error: 'Origin, destination, and date queries are required.' });
    }

    const query = `
      SELECT 
        s.id AS schedule_id,
        s.departure_at, s.arrival_at, s.base_fare, s.available_seats, s.status,
        c1.name AS origin_city, c2.name AS destination_city, r.distance_km, r.duration_minutes,
        b.registration_no, b.bus_type, b.amenities, b.total_seats,
        o.id AS operator_id, o.name AS operator_name, o.rating, o.total_reviews
      FROM schedules s
      JOIN routes r ON s.route_id = r.id
      JOIN master_city c1 ON r.origin_city_id = c1.id
      JOIN master_city c2 ON r.destination_city_id = c2.id
      JOIN buses b ON s.bus_id = b.id
      JOIN operators o ON b.operator_id = o.id
      WHERE c1.name = ? 
        AND c2.name = ? 
        AND DATE(s.departure_at) = ?
        AND s.status = 'scheduled'
      ORDER BY s.departure_at ASC;
    `;

    const [rows] = await db.query(query, [origin, destination, date]);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching schedules:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.getScheduleById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM schedules WHERE id = ?', [id]);
    
    if (rows.length === 0) return res.status(404).json({ message: 'Schedule not found' });
    
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
