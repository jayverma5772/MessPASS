require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

// DB connectivity test
app.get('/ping-db', async (req, res) => {
  try {
    // For MySQL, knex.raw returns [rows, fields]
    const result = await db.raw('SELECT NOW() AS now');
    const now = result?.[0]?.[0]?.now || null;
    res.json({ ok: true, time: now });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});
// Add a new student
app.post('/students/add', async (req, res) => {
  try {
    const { full_name, phone, email } = req.body;

    if (!full_name || !phone) {
      return res.status(400).json({ ok: false, error: 'full_name and phone are required' });
    }

    const [id] = await db('students').insert({
      full_name,
      phone,
      email,
    });

    res.json({ ok: true, id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// List all students
app.get('/students', async (req, res) => {
  try {
    const students = await db('students').select('*');
    res.json({ ok: true, students });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});
// List all plans
app.get('/plans', async (req, res) => {
  try {
    const plans = await db('plans').select('*');
    res.json({ ok: true, plans });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/subscriptions/add', async (req, res) => {
  try {
    const { student_id, plan_id, start_date } = req.body;

    if (!student_id || !plan_id || !start_date) {
      return res.status(400).json({ ok: false, error: 'student_id, plan_id, start_date are required' });
    }

    // Get plan duration
    const plan = await db('plans').where({ id: plan_id }).first();
    if (!plan) return res.status(404).json({ ok: false, error: 'Plan not found' });

    // Calculate end date
    const start = new Date(start_date);
    const end = new Date(start);
    end.setDate(start.getDate() + plan.duration_days - 1);

    const [id] = await db('subscriptions').insert({
      student_id,
      plan_id,
      start_date: start,
      end_date: end,
    });

    res.json({ ok: true, id, start_date: start, end_date: end });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// List all subscriptions

// List all subscriptions
app.get("/subscriptions", async (req, res) => {
  try {
    const subs = await db("subscriptions as s")
      .join("students as st", "s.student_id", "st.id")
      .join("plans as p", "s.plan_id", "p.id")
      .select(
        "s.id",
        "st.full_name as student_name",
        "p.name as plan_name",
        "s.start_date",
        "s.end_date"
      );

    const today = new Date();
    const formatted = subs.map(sub => {
      const end = new Date(sub.end_date);
      let status = end < today ? "expired" : "active";
      return { ...sub, status };
    });

    res.json({ subscriptions: formatted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});


// GET /subscriptions/remind-2d  -> who needs a reminder exactly 2 days before end
app.get('/subscriptions/remind-2d', async (req, res) => {
  try {
    const rows = await db('subscriptions')
      .join('students', 'subscriptions.student_id', 'students.id')
      .join('plans', 'subscriptions.plan_id', 'plans.id')
      .where('subscriptions.status', 'active')
      .andWhere('subscriptions.end_date', '=', db.raw('DATE_ADD(CURDATE(), INTERVAL 2 DAY)'))
      .select(
        'subscriptions.id as subscription_id',
        'students.full_name',
        'students.phone',
        'plans.name as plan_name',
        'subscriptions.end_date'
      )
      .orderBy('students.full_name', 'asc');

    res.json({ ok: true, remind: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});


// List all students
app.get('/students', async (req, res) => {
  try {
    const students = await db('students').select('*');
    res.json({ ok: true, students });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

const port = process.env.PORT || 3000;
const cron = require('node-cron');

// 09:00 every day (server local time)
cron.schedule('0 9 * * *', async () => {
  try {
    const toRemind = await db('subscriptions')
      .join('students', 'subscriptions.student_id', 'students.id')
      .join('plans', 'subscriptions.plan_id', 'plans.id')
      .where('subscriptions.status', 'active')
      .andWhere('subscriptions.end_date', '=', db.raw('DATE_ADD(CURDATE(), INTERVAL 2 DAY)'))
      .select(
        'students.full_name',
        'students.phone',
        'plans.name as plan_name',
        'subscriptions.end_date'
      );

    if (toRemind.length) {
      console.log('🔔 2-day reminders:');
      toRemind.forEach(r =>
        console.log(`- ${r.full_name} (${r.plan_name}) ends on ${r.end_date} — send reminder`)
      );
      // TODO: send WhatsApp/SMS/email here
    } else {
      console.log('🔔 2-day reminders: none today.');
    }
  } catch (err) {
    console.error('Cron error:', err.message);
  }
});


app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
