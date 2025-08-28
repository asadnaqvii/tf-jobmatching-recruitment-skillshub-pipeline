/**
 * Test Complete Pipeline
 * This tests the entire flow with REAL data:
 * - Real job search
 * - Real recruiter finding
 * - Real cover letter generation
 */

require('dotenv').config();
const CompletePipeline = require('./completePipeline');

async function testCompletePipeline() {
  console.log('\n🧪 TESTING COMPLETE OUTREACH PIPELINE');
  console.log('=' . repeat(70));
  console.log('This test will use REAL APIs:');
  console.log('  • RapidAPI JSearch - Find real jobs');
  console.log('  • Hunter.io - Find real recruiters');
  console.log('  • OpenAI GPT-4 - Generate cover letters');
  console.log('  • Supabase - Store results');
  console.log('=' . repeat(70) + '\n');

  const pipeline = new CompletePipeline();

  // Test user ID (you can replace with actual user ID from your database)
  const TEST_USER_ID = 'a1ec2e98-577f-422a-8f53-9a17380b0170';

  try {
    // Run the complete pipeline
    const results = await pipeline.execute(TEST_USER_ID, {
      searchQuery: 'Software Engineer',
      location: 'San Francisco',
      maxJobs: 3,           // Process top 3 matched jobs
      minMatchScore: 30,     // Minimum 30% match score
      findRecruiters: true,  // Find real recruiters
      generateContent: true  // Generate cover letters and emails
    });

    // Display detailed results
    console.log('\n' + '=' . repeat(70));
    console.log('📋 DETAILED RESULTS');
    console.log('=' . repeat(70));

    if (results.success) {
      console.log('\n✅ Pipeline executed successfully!\n');
      
      // Show each job-recruiter match
      results.data.forEach((item, index) => {
        console.log(`\n${index + 1}. JOB MATCH ${index + 1}`);
        console.log('-'.repeat(40));
        
        console.log('Job Details:');
        console.log(`  Title: ${item.job.title}`);
        console.log(`  Company: ${item.job.company}`);
        console.log(`  Location: ${item.job.location}`);
        console.log(`  Match Score: ${item.job.matchScore}%`);
        console.log(`  Apply Link: ${item.job.applyLink}`);
        
        if (item.recruiter) {
          console.log('\nRecruiter Found:');
          console.log(`  Name: ${item.recruiter.name}`);
          console.log(`  Position: ${item.recruiter.position}`);
          console.log(`  Email: ${item.recruiter.email}`);
          console.log(`  Confidence: ${item.recruiter.confidence}%`);
          if (item.recruiter.linkedin) {
            console.log(`  LinkedIn: ${item.recruiter.linkedin}`);
          }
        }
        
        console.log('\nContent Generated:');
        console.log(`  Cover Letter: ${item.content.coverLetterGenerated ? '✅ Yes' : '❌ No'}`);
        console.log(`  Outreach Email: ${item.content.outreachEmailGenerated ? '✅ Yes' : '❌ No'}`);
        console.log(`  Status: ${item.status}`);
      });

      // Show pipeline statistics
      console.log('\n' + '=' . repeat(70));
      console.log('📊 PIPELINE STATISTICS');
      console.log('-'.repeat(40));
      console.log(`Total Jobs Searched: ${results.jobsSearched}`);
      console.log(`Jobs Matched (≥30%): ${results.jobsMatched}`);
      console.log(`Recruiters Found: ${results.recruitersFound}`);
      console.log(`Outreach Prepared: ${results.outreachPrepared}`);
      console.log(`API Calls Used: ${results.apiCallsUsed}`);
      console.log(`Estimated Cost: $${(results.apiCallsUsed * 0.02).toFixed(2)}`);

      // Get and show status from database
      console.log('\n' + '=' . repeat(70));
      console.log('📂 DATABASE STATUS');
      console.log('-'.repeat(40));
      
      const status = await pipeline.getStatus(TEST_USER_ID);
      if (status) {
        console.log(`Total Outreach Records: ${status.total}`);
        console.log(`Pending to Send: ${status.pending}`);
        console.log(`Already Sent: ${status.sent}`);
        console.log(`Responses Received: ${status.responded}`);
        
        if (status.recent.length > 0) {
          console.log('\nMost Recent Outreach:');
          status.recent.slice(0, 3).forEach((r, i) => {
            console.log(`  ${i + 1}. ${r.job_title} at ${r.employer_name}`);
            console.log(`     To: ${r.recruiter_name} (${r.recruiter_email})`);
            console.log(`     Status: ${r.status}`);
            console.log(`     Created: ${new Date(r.created_at).toLocaleString()}`);
          });
        }
      }

    } else {
      console.log('❌ Pipeline failed:', results.error);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error.stack);
  }

  console.log('\n' + '=' . repeat(70));
  console.log('🎯 NEXT STEPS');
  console.log('=' . repeat(70));
  console.log(`
1. Review the found recruiters - they are REAL people
2. Check the generated cover letters in the database
3. Configure email sending (SMTP or SendGrid)
4. Send outreach emails to recruiters
5. Track responses and schedule interviews

To send emails, configure either:
- SMTP settings in .env (Gmail, Outlook, etc.)
- SendGrid API key for bulk sending
- Or manually copy emails from database
`);
}

// Run the test
testCompletePipeline().catch(console.error);