/**
 * API Server for Complete Pipeline
 * Provides endpoints for the frontend to test the pipeline
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const CompletePipeline = require('./completePipeline');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// Initialize Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// Initialize pipeline
const pipeline = new CompletePipeline();

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'TalentFlex Complete Pipeline',
    timestamp: new Date().toISOString()
  });
});

/**
 * Test database connection
 */
app.get('/api/pipeline/test-connection', async (req, res) => {
  try {
    // Test Supabase connection
    const { data: profiles, error: profileError } = await supabase
      .from('user_profiles')
      .select('id')
      .limit(1);

    if (profileError) {
      throw profileError;
    }

    // Check if tables exist
    const tables = ['user_profiles', 'recruiter_outreach', 'ai_recruiter_applications'];
    const tableStatus = {};

    for (const table of tables) {
      const { error } = await supabase
        .from(table)
        .select('id')
        .limit(1);
      
      tableStatus[table] = !error;
    }

    // Get user count
    const { data: users, error: userError } = await supabase
      .from('user_profiles')
      .select('id', { count: 'exact' });

    res.json({
      success: true,
      message: 'Connection successful',
      database: 'connected',
      tables: Object.keys(tableStatus).filter(t => tableStatus[t]),
      userCount: users?.length || 0
    });

  } catch (error) {
    console.error('Connection test error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Execute complete pipeline
 */
app.post('/api/pipeline/execute', async (req, res) => {
  try {
    const {
      userId,
      searchQuery = 'Software Engineer',
      location = 'San Francisco',
      maxJobs = 3,
      minMatchScore = 30,
      findRecruiters = true,
      generateContent = true
    } = req.body;

    console.log('\n📡 API Request received:');
    console.log(`  User ID: ${userId}`);
    console.log(`  Search: ${searchQuery} in ${location}`);
    console.log(`  Settings: ${maxJobs} jobs, ${minMatchScore}% minimum match`);

    // Execute the pipeline
    const results = await pipeline.execute(userId, {
      searchQuery,
      location,
      maxJobs,
      minMatchScore,
      findRecruiters,
      generateContent
    });

    res.json(results);

  } catch (error) {
    console.error('Pipeline execution error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get pipeline status for a user
 */
app.get('/api/pipeline/status/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const status = await pipeline.getStatus(userId);

    res.json({
      success: true,
      status
    });

  } catch (error) {
    console.error('Status fetch error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get all profiles
 */
app.get('/api/profiles', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      profiles: data
    });

  } catch (error) {
    console.error('Profiles fetch error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get single profile
 */
app.get('/api/profiles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    res.json({
      success: true,
      profile: data
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Create new profile
 */
app.post('/api/profiles', async (req, res) => {
  try {
    const profileData = req.body;
    
    // Convert target_roles string to array if needed
    if (typeof profileData.target_roles === 'string') {
      profileData.target_roles = profileData.target_roles
        .split(',')
        .map(role => role.trim())
        .filter(role => role.length > 0);
    }
    
    // Ensure skills is an array
    if (!Array.isArray(profileData.skills)) {
      profileData.skills = [];
    }
    
    // Generate a new UUID for the profile
    const { data: authUser, error: authError } = await supabase.auth.signUp({
      email: profileData.email,
      password: Math.random().toString(36).slice(-12) // Random password
    });

    if (authError && !authError.message.includes('already registered')) {
      throw authError;
    }

    // Create or update profile
    const { data, error } = await supabase
      .from('user_profiles')
      .upsert({
        ...profileData,
        id: authUser?.user?.id || profileData.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      profile: data
    });

  } catch (error) {
    console.error('Profile create error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Update profile
 */
app.put('/api/profiles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const profileData = req.body;
    
    // Convert target_roles string to array if needed
    if (typeof profileData.target_roles === 'string') {
      profileData.target_roles = profileData.target_roles
        .split(',')
        .map(role => role.trim())
        .filter(role => role.length > 0);
    }
    
    // Ensure skills is an array
    if (!Array.isArray(profileData.skills)) {
      profileData.skills = [];
    }
    
    const { data, error } = await supabase
      .from('user_profiles')
      .update({
        ...profileData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      profile: data
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get recent outreach records with full content
 */
app.get('/api/outreach/recent/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const { data, error } = await supabase
      .from('recruiter_outreach')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) throw error;

    res.json({
      success: true,
      outreach: data
    });

  } catch (error) {
    console.error('Outreach fetch error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get outreach details with content
 */
app.get('/api/outreach/details/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('recruiter_outreach')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    res.json({
      success: true,
      details: data
    });

  } catch (error) {
    console.error('Outreach details fetch error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Update outreach status (mark as sent, responded, etc.)
 */
app.patch('/api/outreach/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const { data, error } = await supabase
      .from('recruiter_outreach')
      .update({ 
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json({
      success: true,
      outreach: data
    });

  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log('\n' + '=' . repeat(60));
  console.log('🚀 COMPLETE PIPELINE SERVER STARTED');
  console.log('=' . repeat(60));
  console.log(`\n✅ Server running on http://localhost:${PORT}`);
  console.log(`📊 Frontend: http://localhost:${PORT}/index.html`);
  console.log(`🔌 API Base: http://localhost:${PORT}/api`);
  console.log('\nAvailable endpoints:');
  console.log('  GET  /api/health');
  console.log('  GET  /api/pipeline/test-connection');
  console.log('  POST /api/pipeline/execute');
  console.log('  GET  /api/pipeline/status/:userId');
  console.log('  GET  /api/outreach/recent/:userId');
  console.log('  PATCH /api/outreach/:id/status');
  console.log('\n' + '=' . repeat(60));
});

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});