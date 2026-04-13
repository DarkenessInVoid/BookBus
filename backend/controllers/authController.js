const db = require('../config/db');

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const role_id = 4; // default to customer role (4) from seed logic

    const query = `
      INSERT INTO users (role_id, name, email, phone, password_hash, is_verified, status) 
      VALUES (?, ?, ?, ?, MD5(?), 1, 'active')
    `;

    const [result] = await db.query(query, [role_id, name, email, phone, password]);

    res.status(201).json({ 
      message: 'Registration successful', 
      user_id: result.insertId 
    });
  } catch (err) {
    console.error('Registration Error:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email or phone already exists' });
    }
    res.status(500).json({ error: 'Failed to register user' });
  }
};

exports.login = async (req, res) => {
  try {
    const { loginId, password } = req.body;

    if (!loginId || !password) {
      return res.status(400).json({ error: 'Email/Mobile and password are required' });
    }

    const query = `
      SELECT id, role_id, name, email, phone, status 
      FROM users 
      WHERE (email = ? OR phone = ?) AND password_hash = MD5(?)
    `;

    const [users] = await db.query(query, [loginId, loginId, password]);

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = users[0];

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account is suspended or inactive' });
    }

    // Usually we would generate a JWT here, for this simplified version returning user is sufficient.
    res.json({ message: 'Login successful', user });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: 'Failed to login' });
  }
};
