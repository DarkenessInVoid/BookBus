const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');

/**
 * @swagger
 * tags:
 *   name: Schedules
 *   description: Bus schedules and searching
 */

/**
 * @swagger
 * /api/schedules/search:
 *   get:
 *     summary: Search for available buses
 *     tags: [Schedules]
 *     parameters:
 *       - in: query
 *         name: origin
 *         schema:
 *           type: string
 *         required: true
 *         description: Origin city (e.g. Bengaluru)
 *       - in: query
 *         name: destination
 *         schema:
 *           type: string
 *         required: true
 *         description: Destination city (e.g. Mumbai)
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         required: true
 *         description: Travel date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: List of available buses.
 *       400:
 *         description: Missing query parameters.
 */
router.get('/search', scheduleController.searchSchedules);

/**
 * @swagger
 * /api/schedules/{id}:
 *   get:
 *     summary: Get schedule details by ID
 *     tags: [Schedules]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Schedule ID
 *     responses:
 *       200:
 *         description: Detailed schedule info
 *       404:
 *         description: Schedule not found
 */
router.get('/:id', scheduleController.getScheduleById);

module.exports = router;
