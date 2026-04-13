const db = require('../config/db');

// --- STATES ---
exports.getStates = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM master_state ORDER BY id DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.addState = async (req, res) => {
  try {
    const { name, status } = req.body;
    if(!name) return res.status(400).json({error: "State name is required"});
    
    const [result] = await db.query('INSERT INTO master_state (name, status) VALUES (?, ?)', [name, status || 'active']);
    res.status(201).json({ id: result.insertId, name, status: status || 'active' });
  } catch (err) { 
      res.status(500).json({ error: err.message }); 
  }
};

exports.deleteState = async (req, res) => {
  try {
    await db.query('DELETE FROM master_state WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
}

// --- CITIES ---
exports.getCities = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT c.*, s.name as state_name 
      FROM master_city c 
      JOIN master_state s ON c.state_id = s.id 
      ORDER BY c.id DESC
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.addCity = async (req, res) => {
  try {
    const { state_id, name, status } = req.body;
    if(!name || !state_id) return res.status(400).json({error: "City name and State ID are required"});

    const [result] = await db.query('INSERT INTO master_city (state_id, name, status) VALUES (?, ?, ?)', [state_id, name, status || 'active']);
    
    // Fetch state name for response
    const [[stateQuery]] = await db.query('SELECT name FROM master_state WHERE id=?',[state_id]);

    res.status(201).json({ id: result.insertId, state_id, name, state_name: stateQuery?.name, status: status || 'active' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteCity = async (req, res) => {
  try {
    await db.query('DELETE FROM master_city WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
}

// --- ROLES ---
exports.getRoles = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM roles ORDER BY id ASC');
    res.json(rows);
  } catch(err) { res.status(500).json({error: err.message}); }
};

// --- USERS ---
exports.getUsers = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT u.id, u.name, u.email, u.phone, u.status, u.created_at, r.name as role_name 
      FROM users u 
      JOIN roles r ON u.role_id = r.id 
      ORDER BY u.id DESC
    `);
    res.json(rows);
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await db.query('UPDATE users SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, status });
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.deleteUser = async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch(err) { res.status(500).json({error: err.message}); }
};

// --- OPERATORS ---
exports.getOperators = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM operators ORDER BY name ASC');
    res.json(rows);
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.addOperator = async (req, res) => {
  try {
    const { name, contact_email, contact_phone, address, city, state, gst_number, status } = req.body;
    const [result] = await db.query(
      'INSERT INTO operators (name, contact_email, contact_phone, address, city, state, gst_number, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, contact_email, contact_phone, address, city, state, gst_number, status || 'active']
    );
    res.status(201).json({ id: result.insertId });
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateOperator = async (req, res) => {
  try {
    const { name, contact_email, contact_phone, address, city, state, gst_number, status } = req.body;
    await db.query(
      'UPDATE operators SET name=?, contact_email=?, contact_phone=?, address=?, city=?, state=?, gst_number=?, status=? WHERE id=?',
      [name, contact_email, contact_phone, address, city, state, gst_number, status, req.params.id]
    );
    res.json({ success: true });
  } catch(err) { res.status(500).json({error: err.message}); }
};

// --- BUSES ---
exports.getBuses = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, o.name as operator_name 
      FROM buses b 
      JOIN operators o ON b.operator_id = o.id 
      ORDER BY b.id DESC
    `);
    res.json(rows);
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.addBus = async (req, res) => {
  try {
    const { operator_id, registration_no, bus_type, total_seats, amenities, manufacture_year, status } = req.body;
    const [result] = await db.query(
      'INSERT INTO buses (operator_id, registration_no, bus_type, total_seats, amenities, manufacture_year, status) VALUES (?, ?, ?, ?, ?, ?, ?)', 
      [operator_id, registration_no, bus_type, total_seats, JSON.stringify(amenities || []), manufacture_year, status || 'active']
    );
    res.status(201).json({ id: result.insertId });
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateBus = async (req, res) => {
  try {
    const { operator_id, registration_no, bus_type, total_seats, amenities, manufacture_year, status } = req.body;
    await db.query(
      'UPDATE buses SET operator_id=?, registration_no=?, bus_type=?, total_seats=?, amenities=?, manufacture_year=?, status=? WHERE id=?', 
      [operator_id, registration_no, bus_type, total_seats, JSON.stringify(amenities || []), manufacture_year, status, req.params.id]
    );
    res.json({ success: true });
  } catch(err) { res.status(500).json({error: err.message}); }
};

// --- ROUTES ---
exports.getRoutes = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.*, o.name as operator_name, c1.name as origin_name, c2.name as destination_name 
      FROM routes r 
      JOIN operators o ON r.operator_id = o.id 
      JOIN master_city c1 ON r.origin_city_id = c1.id 
      JOIN master_city c2 ON r.destination_city_id = c2.id 
      ORDER BY r.id DESC
    `);
    res.json(rows);
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.addRoute = async (req, res) => {
  try {
    const { operator_id, origin_city_id, destination_city_id, distance_km, duration_minutes, is_popular } = req.body;
    if (origin_city_id === destination_city_id) return res.status(400).json({ error: "Origin and destination cities cannot be identical." });

    const [result] = await db.query(
      'INSERT INTO routes (operator_id, origin_city_id, destination_city_id, distance_km, duration_minutes, is_popular) VALUES (?, ?, ?, ?, ?, ?)', 
      [operator_id, origin_city_id, destination_city_id, distance_km, duration_minutes, is_popular || 0]
    );
    res.status(201).json({ id: result.insertId });
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.updateRoute = async (req, res) => {
  try {
    const { operator_id, origin_city_id, destination_city_id, distance_km, duration_minutes, is_popular } = req.body;
    if (origin_city_id === destination_city_id) return res.status(400).json({ error: "Origin and destination cities cannot be identical." });

    await db.query(
      'UPDATE routes SET operator_id=?, origin_city_id=?, destination_city_id=?, distance_km=?, duration_minutes=?, is_popular=? WHERE id=?', 
      [operator_id, origin_city_id, destination_city_id, distance_km, duration_minutes, is_popular, req.params.id]
    );
    res.json({ success: true });
  } catch(err) { res.status(500).json({error: err.message}); }
};

// --- TRIP TEMPLATES ---
const { generateFutureSchedules } = require('../cron/tripScheduler');

exports.getTemplates = async (req, res) => {
  try {
    const [rows] = await db.query(`
       SELECT t.*, b.registration_no, r.origin_city_id, r.destination_city_id, c1.name as origin_name, c2.name as destination_name
       FROM trip_templates t
       JOIN buses b ON t.bus_id = b.id
       JOIN routes r ON t.route_id = r.id
       JOIN master_city c1 ON r.origin_city_id = c1.id
       JOIN master_city c2 ON r.destination_city_id = c2.id
       ORDER BY t.id DESC
    `);
    res.json(rows);
  } catch(err) { res.status(500).json({error: err.message}); }
};

exports.addTemplate = async (req, res) => {
  try {
    const { bus_id, route_id, departure_time, duration_minutes, base_fare, recurrence, day_of_week } = req.body;
    const [result] = await db.query(
      'INSERT INTO trip_templates (bus_id, route_id, departure_time, duration_minutes, base_fare, recurrence, day_of_week) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [bus_id, route_id, departure_time, duration_minutes, base_fare, recurrence, day_of_week]
    );

    // Automatically provision records forward!
    await generateFutureSchedules(30);

    res.status(201).json({ id: result.insertId, success: true });
  } catch(err) { res.status(500).json({error: err.message}); }
};
