const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase Init
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase = null;
if (supabaseUrl && supabaseUrl !== 'your_supabase_url' && supabaseKey && supabaseKey !== 'your_service_role_key') {
  supabase = createClient(supabaseUrl, supabaseKey);
} else {
  console.warn('Supabase credentials missing or invalid. Backend will run with limited functionality.');
}

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'DEGO Backend is running' });
});

// Waitlist Enrollment
app.post('/api/waitlist', async (req, res) => {
  const { email, role } = req.body;

  if (!email || !role) {
    return res.status(400).json({ error: 'Email and role are required' });
  }

  if (!supabase) {
    console.log('Mocked Waitlist Entry:', { email, role });
    return res.status(201).json({ message: 'Successfully joined the waitlist! (Mocked mode)' });
  }

  try {
    const { data, error } = await supabase
      .from('waitlist')
      .insert([{ email, role, created_at: new Date() }]);

    if (error) throw error;

    res.status(201).json({ message: 'Successfully joined the waitlist!', data });
  } catch (error) {
    console.error('Waitlist Error:', error);
    res.status(500).json({ error: 'Failed to join waitlist' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
