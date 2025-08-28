/**
 * Test Supabase Connection and Dataflow
 * Verifies all database operations are working correctly
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function testSupabaseConnection() {
  console.log('\n🔍 TESTING SUPABASE CONNECTION & DATAFLOW');
  console.log('=' . repeat(70));
  
  const results = {
    connection: false,
    tables: {},
    operations: {}
  };

  try {
    // Test 1: Basic Connection
    console.log('\n1️⃣ Testing Connection...');
    const { data: profilesTest, error: connError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);
    
    if (!connError) {
      results.connection = true;
      console.log('✅ Connected to Supabase successfully!');
    } else {
      console.log('❌ Connection failed:', connError.message);
      return results;
    }

    // Test 2: Check Required Tables
    console.log('\n2️⃣ Checking Required Tables...');
    const tables = [
      'profiles',
      'recruiter_outreach', 
      'ai_recruiter_applications',
      'ai_recruiter_settings',
      'skills',
      'user_skills'
    ];

    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      results.tables[table] = !error;
      console.log(`  ${!error ? '✅' : '❌'} Table: ${table}`);
      if (error && error.code !== 'PGRST116') {
        console.log(`     Error: ${error.message}`);
      }
    }

    // Test 3: Get a test user profile
    console.log('\n3️⃣ Fetching Test User Profile...');
    const { data: profiles, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1);

    if (profiles && profiles.length > 0) {
      const testUser = profiles[0];
      console.log('✅ Found test user:');
      console.log(`  Name: ${testUser.full_name}`);
      console.log(`  Email: ${testUser.email}`);
      console.log(`  Skills: ${testUser.skills?.join(', ') || 'None'}`);
      console.log(`  Experience: ${testUser.experience_years || 0} years`);
      
      results.operations.readProfile = true;

      // Test 4: Insert test outreach record
      console.log('\n4️⃣ Testing Data Insert (recruiter_outreach)...');
      
      const testOutreach = {
        user_id: testUser.id,
        job_id: 'test_job_123',
        job_title: 'Test Software Engineer',
        employer_name: 'Test Company Inc',
        match_score: 75,
        recruiter_email: 'test.recruiter@example.com',
        recruiter_name: 'Test Recruiter',
        recruiter_position: 'HR Manager',
        cover_letter: 'This is a test cover letter...',
        outreach_message: 'This is a test outreach email...',
        confidence_score: 95,
        status: 'test',
        created_at: new Date().toISOString()
      };

      const { error: insertError } = await supabase
        .from('recruiter_outreach')
        .insert(testOutreach);

      if (!insertError) {
        console.log('✅ Successfully inserted test record');
        results.operations.insert = true;

        // Test 5: Read back the record
        console.log('\n5️⃣ Testing Data Retrieval...');
        const { data: outreachData, error: readError } = await supabase
          .from('recruiter_outreach')
          .select('*')
          .eq('job_id', 'test_job_123')
          .single();

        if (!readError && outreachData) {
          console.log('✅ Successfully retrieved test record');
          console.log(`  Job: ${outreachData.job_title}`);
          console.log(`  Recruiter: ${outreachData.recruiter_name}`);
          results.operations.read = true;

          // Test 6: Update the record
          console.log('\n6️⃣ Testing Data Update...');
          const { error: updateError } = await supabase
            .from('recruiter_outreach')
            .update({ status: 'updated_test' })
            .eq('job_id', 'test_job_123');

          if (!updateError) {
            console.log('✅ Successfully updated test record');
            results.operations.update = true;
          }

          // Test 7: Delete test record
          console.log('\n7️⃣ Cleaning Up Test Data...');
          const { error: deleteError } = await supabase
            .from('recruiter_outreach')
            .delete()
            .eq('job_id', 'test_job_123');

          if (!deleteError) {
            console.log('✅ Successfully deleted test record');
            results.operations.delete = true;
          }
        }
      } else {
        console.log('❌ Insert failed:', insertError.message);
      }

      // Test 8: Check existing outreach records
      console.log('\n8️⃣ Checking Existing Outreach Records...');
      const { data: existingOutreach, error: outreachError } = await supabase
        .from('recruiter_outreach')
        .select('*')
        .eq('user_id', testUser.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (!outreachError) {
        console.log(`✅ Found ${existingOutreach?.length || 0} existing outreach records`);
        
        if (existingOutreach && existingOutreach.length > 0) {
          console.log('\nRecent Outreach:');
          existingOutreach.forEach((rec, i) => {
            console.log(`  ${i + 1}. ${rec.job_title} at ${rec.employer_name}`);
            console.log(`     To: ${rec.recruiter_name} (${rec.recruiter_email})`);
            console.log(`     Status: ${rec.status}`);
          });
        }
      }

    } else {
      console.log('❌ No user profiles found. Please create a user first.');
    }

    // Summary
    console.log('\n' + '=' . repeat(70));
    console.log('📊 CONNECTION TEST SUMMARY');
    console.log('=' . repeat(70));
    console.log(`Connection: ${results.connection ? '✅ Connected' : '❌ Failed'}`);
    console.log(`Tables Found: ${Object.values(results.tables).filter(v => v).length}/${Object.keys(results.tables).length}`);
    console.log('Operations:');
    console.log(`  Read: ${results.operations.read ? '✅' : '❌'}`);
    console.log(`  Insert: ${results.operations.insert ? '✅' : '❌'}`);
    console.log(`  Update: ${results.operations.update ? '✅' : '❌'}`);
    console.log(`  Delete: ${results.operations.delete ? '✅' : '❌'}`);

    const allOperationsWork = Object.values(results.operations).every(v => v);
    if (allOperationsWork) {
      console.log('\n✅ ALL DATABASE OPERATIONS WORKING CORRECTLY!');
      console.log('The pipeline can successfully store and retrieve data.');
    }

    return results;

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    return results;
  }
}

// Run the test
testSupabaseConnection().then(results => {
  console.log('\n' + '=' . repeat(70));
  console.log('Test complete. Supabase is', results.connection ? 'working!' : 'not working.');
}).catch(console.error);