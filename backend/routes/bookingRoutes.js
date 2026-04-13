const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Managing bookings and reservations
 */

/**
 * @swagger
 * /api/bookings:
 *   post:
 *     summary: Initialize a new booking
 *     tags: [Bookings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - schedule_id
 *               - total_amount
 *             properties:
 *               user_id:
 *                 type: integer
 *               schedule_id:
 *                 type: integer
 *               total_amount:
 *                 type: number
 *     responses:
 *       201:
 *         description: Booking initialized successfully
 *       400:
 *         description: Missing required fields
 */
router.post('/', bookingController.createBooking);

/**
 * @swagger
 * /api/bookings/user/{user_id}:
 *   get:
 *     summary: Get all bookings for a user
 *     tags: [Bookings]
 *     parameters:
 *       - in: path
 *         name: user_id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The ID of the user
 *     responses:
 *       200:
 *         description: List of bookings for the user
 */
router.get('/user/:user_id', bookingController.getUserBookings);

module.exports = router;
