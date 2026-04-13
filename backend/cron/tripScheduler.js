const cron = require('node-cron');
const db = require('../config/db');

// Setup Schema if not exists
const runMigrations = async () => {
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS trip_templates (
              id               INT UNSIGNED    NOT NULL AUTO_INCREMENT,
              bus_id           INT UNSIGNED    NOT NULL,
              route_id         INT UNSIGNED    NOT NULL,
              departure_time   TIME            NOT NULL,
              duration_minutes SMALLINT UNSIGNED NOT NULL,
              base_fare        DECIMAL(8,2)    NOT NULL,
              recurrence       ENUM('daily','weekly') NOT NULL DEFAULT 'daily',
              day_of_week      TINYINT         NULL DEFAULT NULL, 
              status           ENUM('active','inactive') NOT NULL DEFAULT 'active',
              PRIMARY KEY (id),
              CONSTRAINT fk_tt_bus FOREIGN KEY (bus_id) REFERENCES buses(id),
              CONSTRAINT fk_tt_route FOREIGN KEY (route_id) REFERENCES routes(id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log('[CRON] Trip templates schema verified successfully.');
    } catch(err) {
        console.error('[CRON INIT ERROR]', err);
    }
};

const generateFutureSchedules = async (daysAhead) => {
    console.log(`[CRON] Generating automated schedules for the next ${daysAhead} days...`);
    const [templates] = await db.query(`
        SELECT t.*, b.total_seats 
        FROM trip_templates t 
        JOIN buses b ON t.bus_id = b.id 
        WHERE t.status = 'active'
    `);

    if(templates.length === 0) return;

    for (let dayOffset = 0; dayOffset <= daysAhead; dayOffset++) {
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + dayOffset);
        
        // Format YYYY-MM-DD
        const targetDateStr = targetDate.toISOString().split('T')[0];
        const targetDayOfWeek = targetDate.getDay(); // 0(Sun) - 6(Sat)

        for(let t of templates) {
            if (t.recurrence === 'weekly' && t.day_of_week !== targetDayOfWeek) {
                continue; 
            }

            const departureDatetime = `${targetDateStr} ${t.departure_time}`;
            
            const arrDate = new Date(targetDate);
            const depHours = parseInt(t.departure_time.split(':')[0]);
            const depMins = parseInt(t.departure_time.split(':')[1]);
            
            arrDate.setHours(depHours);
            arrDate.setMinutes(depMins + t.duration_minutes);
            
            // Generate valid MySQL DATETIME string handling UTC offsets smoothly
            const arrDateStr = arrDate.getFullYear() + '-' +
                String(arrDate.getMonth() + 1).padStart(2, '0') + '-' +
                String(arrDate.getDate()).padStart(2, '0') + ' ' +
                String(arrDate.getHours()).padStart(2, '0') + ':' +
                String(arrDate.getMinutes()).padStart(2, '0') + ':00';

            // Duplicate prevention
            const [existing] = await db.query(
                'SELECT id FROM schedules WHERE bus_id=? AND route_id=? AND DATE(departure_at)=DATE(?)', 
                [t.bus_id, t.route_id, departureDatetime]
            );

            if(existing.length === 0) {
                await db.query(
                    `INSERT INTO schedules (bus_id, route_id, departure_at, arrival_at, base_fare, available_seats, status) 
                     VALUES (?, ?, ?, ?, ?, ?, 'scheduled')`,
                    [t.bus_id, t.route_id, departureDatetime, arrDateStr, t.base_fare, t.total_seats]
                );
                console.log(`[CRON] -> Dispatched auto-schedule for Bus ${t.bus_id} on ${targetDateStr}`);
            }
        }
    }
}

// 1. Run migrations immediately
runMigrations();

// 2. Schedule node-cron loop every single night at 01:00 AM server time.
cron.schedule('0 1 * * *', async () => {
    try {
        await generateFutureSchedules(30); 
    } catch(err) {
        console.error('[CRON ERROR]', err);
    }
});

// Export manual triggers
module.exports = { generateFutureSchedules };
