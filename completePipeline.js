/**
 * Complete Outreach Pipeline
 * Connects: Job Search → AI Matching → Hunter.io Recruiter Finding → GPT-4 Cover Letters → Email Outreach
 * 
 * This is a REAL pipeline that:
 * 1. Searches for actual jobs from real companies
 * 2. Matches them to user profile
 * 3. Finds REAL recruiters at those companies using Hunter.io
 * 4. Generates personalized cover letters and outreach emails
 * 5. Stores everything for tracking and sending
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const OpenAI = require('openai');
const fetch = require('node-fetch');

// Initialize services
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class CompletePipeline {
  constructor() {
    this.hunterApiKey = process.env.HUNTER_API_KEY;
    this.rapidApiKey = process.env.RAPIDAPI_KEY;
    this.apiCallsToday = 0;
    this.maxApiCalls = parseInt(process.env.MAX_API_CALLS_PER_DAY) || 20;
  }

  /**
   * MAIN PIPELINE EXECUTION
   * This is the complete flow from job search to recruiter outreach
   */
  async execute(userId, options = {}) {
    const {
      searchQuery = 'Software Engineer',
      location = 'San Francisco',
      maxJobs = 5,
      minMatchScore = 30,
      findRecruiters = true,
      generateContent = true
    } = options;

    console.log('\n🚀 STARTING COMPLETE OUTREACH PIPELINE');
    console.log('=' . repeat(70));
    console.log(`User ID: ${userId}`);
    console.log(`Search: ${searchQuery} in ${location}`);
    console.log(`Settings: Max ${maxJobs} jobs, Min ${minMatchScore}% match`);
    console.log('=' . repeat(70) + '\n');

    const results = {
      success: false,
      user: null,
      jobsSearched: 0,
      jobsMatched: 0,
      recruitersFound: 0,
      outreachPrepared: 0,
      apiCallsUsed: 0,
      data: []
    };

    try {
      // STEP 1: Get user profile
      console.log('📋 STEP 1: Fetching User Profile');
      console.log('-'.repeat(40));
      
      const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError || !profile) {
        throw new Error('User profile not found');
      }

      results.user = {
        name: profile.full_name,
        email: profile.email,
        skills: profile.skills || [],
        experience: profile.experience_years || 0,
        targetRoles: profile.target_roles || searchQuery
      };

      console.log(`✅ User: ${results.user.name}`);
      console.log(`   Email: ${results.user.email}`);
      console.log(`   Skills: ${results.user.skills.join(', ')}`);
      console.log(`   Experience: ${results.user.experience} years`);

      // STEP 2: Search for jobs
      console.log('\n📍 STEP 2: Searching for Jobs');
      console.log('-'.repeat(40));

      const jobs = await this.searchJobs(searchQuery, location);
      results.jobsSearched = jobs.length;
      results.apiCallsUsed++;

      console.log(`✅ Found ${jobs.length} jobs from real companies`);

      // STEP 3: Calculate match scores
      console.log('\n🎯 STEP 3: Calculating Match Scores');
      console.log('-'.repeat(40));

      const matchedJobs = await this.calculateMatches(jobs, profile);
      const topJobs = matchedJobs
        .filter(job => job.matchScore >= minMatchScore)
        .slice(0, maxJobs);

      results.jobsMatched = topJobs.length;

      console.log(`✅ ${topJobs.length} jobs match your profile (≥${minMatchScore}%)`);
      topJobs.forEach((job, i) => {
        console.log(`   ${i + 1}. ${job.job_title} at ${job.employer_name} (${job.matchScore}% match)`);
      });

      // STEP 4: Find real recruiters at matched companies
      if (findRecruiters && topJobs.length > 0) {
        console.log('\n👥 STEP 4: Finding Real Recruiters');
        console.log('-'.repeat(40));

        for (const job of topJobs) {
          // Check API limit
          if (this.apiCallsToday >= this.maxApiCalls) {
            console.log('⚠️  API call limit reached for today');
            break;
          }

          console.log(`\n🔍 Searching for recruiters at ${job.employer_name}...`);
          
          const recruiters = await this.findRecruiters(job.employer_name);
          this.apiCallsToday++;
          results.apiCallsUsed++;

          if (recruiters.length > 0) {
            const recruiter = recruiters[0]; // Take the best match
            results.recruitersFound++;

            console.log(`   ✅ Found: ${recruiter.name}`);
            console.log(`      Position: ${recruiter.position}`);
            console.log(`      Email: ${recruiter.email}`);
            console.log(`      Confidence: ${recruiter.confidence}%`);

            // STEP 5: Generate personalized content
            let coverLetter = null;
            let outreachEmail = null;

            if (generateContent) {
              console.log(`   📝 Generating personalized content...`);
              
              // Generate cover letter
              coverLetter = await this.generateCoverLetter(profile, job);
              results.apiCallsUsed++;

              // Generate recruiter outreach email
              outreachEmail = await this.generateOutreachEmail(
                profile, 
                job, 
                recruiter, 
                coverLetter
              );
              results.apiCallsUsed++;

              console.log(`   ✅ Cover letter and outreach email generated`);
            }

            // STEP 6: Store in database
            const stored = await this.storeOutreach({
              userId,
              job,
              recruiter,
              coverLetter,
              outreachEmail
            });

            if (stored) {
              results.outreachPrepared++;
              console.log(`   ✅ Stored in database for sending`);
            } else {
              console.log(`   ⚠️ Failed to store in database`);
            }

            // Add to results
            results.data.push({
              job: {
                id: job.job_id,
                title: job.job_title,
                company: job.employer_name,
                location: `${job.job_city}, ${job.job_state}`,
                matchScore: job.matchScore,
                applyLink: job.job_apply_link
              },
              recruiter: {
                name: recruiter.name,
                email: recruiter.email,
                position: recruiter.position,
                confidence: recruiter.confidence,
                linkedin: recruiter.linkedin
              },
              content: {
                coverLetterGenerated: !!coverLetter,
                outreachEmailGenerated: !!outreachEmail
              },
              status: 'ready_to_send'
            });
          } else {
            console.log(`   ⚠️  No recruiters found for ${job.employer_name}`);
          }
        }
      }

      // FINAL SUMMARY
      console.log('\n' + '=' . repeat(70));
      console.log('📊 PIPELINE EXECUTION COMPLETE');
      console.log('=' . repeat(70));
      console.log(`✅ Jobs Searched: ${results.jobsSearched}`);
      console.log(`✅ Jobs Matched: ${results.jobsMatched}`);
      console.log(`✅ Recruiters Found: ${results.recruitersFound}`);
      console.log(`✅ Outreach Prepared: ${results.outreachPrepared}`);
      console.log(`📡 API Calls Used: ${results.apiCallsUsed}`);
      console.log(`💰 Estimated Cost: $${(results.apiCallsUsed * 0.02).toFixed(2)}`);

      results.success = true;
      return results;

    } catch (error) {
      console.error('❌ Pipeline Error:', error.message);
      results.error = error.message;
      return results;
    }
  }

  /**
   * Search for real jobs using RapidAPI JSearch
   */
  async searchJobs(query, location = '') {
    const searchQuery = location ? `${query} ${location}` : query;
    const url = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(searchQuery)}&page=1&num_pages=1`;

    const response = await fetch(url, {
      headers: {
        'X-RapidAPI-Key': this.rapidApiKey,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'
      }
    });

    const data = await response.json();
    
    if (!data.data) return [];

    return data.data.map(job => ({
      job_id: job.job_id,
      job_title: job.job_title,
      employer_name: job.employer_name,
      job_city: job.job_city || 'Remote',
      job_state: job.job_state || '',
      job_country: job.job_country,
      job_description: job.job_description,
      job_is_remote: job.job_is_remote,
      job_apply_link: job.job_apply_link,
      job_posted_date: job.job_employment_type,
      job_required_experience: job.job_required_experience,
      job_required_skills: job.job_required_skills,
      matchScore: 0
    }));
  }

  /**
   * Calculate match scores between jobs and user profile
   */
  async calculateMatches(jobs, profile) {
    return jobs.map(job => {
      let score = 0;
      const maxScore = 100;

      // Skills matching (40% weight)
      const jobDesc = (job.job_description || '').toLowerCase();
      const userSkills = profile.skills || [];
      let skillMatches = 0;

      userSkills.forEach(skill => {
        if (jobDesc.includes(skill.toLowerCase())) {
          skillMatches++;
        }
      });

      if (userSkills.length > 0) {
        score += (skillMatches / userSkills.length) * 40;
      }

      // Title matching (30% weight)
      const targetRoles = Array.isArray(profile.target_roles) 
        ? profile.target_roles.join(' ').toLowerCase()
        : (profile.target_roles || '').toLowerCase();
      const jobTitle = job.job_title.toLowerCase();

      if (targetRoles && jobTitle) {
        const titleWords = targetRoles.split(' ');
        let titleMatches = 0;
        
        titleWords.forEach(word => {
          if (word && jobTitle.includes(word)) titleMatches++;
        });

        if (titleWords.length > 0) {
          score += (titleMatches / titleWords.length) * 30;
        }
      }

      // Experience matching (20% weight)
      if (job.job_required_experience) {
        const required = parseInt(job.job_required_experience.years_of_experience) || 0;
        const userExp = profile.experience_years || 0;
        
        if (userExp >= required) {
          score += 20;
        } else if (userExp >= required - 1) {
          score += 10;
        }
      } else {
        score += 10; // No experience requirement specified
      }

      // Remote preference (10% weight)
      if (profile.remote_preference && job.job_is_remote) {
        score += 10;
      }

      job.matchScore = Math.round(Math.min(score, maxScore));
      return job;
    }).sort((a, b) => b.matchScore - a.matchScore);
  }

  /**
   * Find real recruiters at a company using Hunter.io
   */
  async findRecruiters(companyName) {
    try {
      // Convert company name to domain
      const domain = this.companyToDomain(companyName);
      
      const url = `https://api.hunter.io/v2/domain-search?` +
        `domain=${domain}&` +
        `department=hr,management&` +
        `type=personal&` +
        `limit=2&` + // Minimize API usage
        `api_key=${this.hunterApiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!data.data?.emails || data.data.emails.length === 0) {
        return [];
      }

      // Filter and format recruiters
      return data.data.emails
        .filter(person => {
          const position = (person.position || '').toLowerCase();
          const dept = (person.department || '').toLowerCase();
          
          return position.includes('recruit') ||
                 position.includes('talent') ||
                 position.includes('hr') ||
                 position.includes('human') ||
                 position.includes('people') ||
                 dept === 'hr' ||
                 dept === 'human_resources';
        })
        .map(person => ({
          email: person.value,
          name: `${person.first_name} ${person.last_name}`,
          firstName: person.first_name,
          lastName: person.last_name,
          position: person.position || 'HR Professional',
          department: person.department || 'HR',
          confidence: person.confidence,
          linkedin: person.linkedin,
          verified: person.verification?.status === 'valid'
        }));

      // If no HR found, return first person as fallback
      if (data.data.emails.length > 0) {
        const person = data.data.emails[0];
        return [{
          email: person.value,
          name: `${person.first_name} ${person.last_name}`,
          firstName: person.first_name,
          lastName: person.last_name,
          position: person.position || 'Professional',
          department: person.department || '',
          confidence: person.confidence,
          linkedin: person.linkedin
        }];
      }

      return [];
    } catch (error) {
      console.error(`Error finding recruiters: ${error.message}`);
      return [];
    }
  }

  /**
   * Convert company name to domain
   */
  companyToDomain(company) {
    let domain = company.toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[^a-z0-9]/g, '')
      .replace(/inc$/g, '')
      .replace(/llc$/g, '')
      .replace(/ltd$/g, '')
      .replace(/corp$/g, '')
      .replace(/corporation$/g, '')
      .replace(/company$/g, '');

    if (!domain.includes('.')) {
      domain += '.com';
    }

    return domain;
  }

  /**
   * Generate personalized cover letter using GPT-4
   */
  async generateCoverLetter(profile, job) {
    const prompt = `Write a compelling cover letter:

Candidate: ${profile.full_name}
Skills: ${profile.skills?.join(', ')}
Experience: ${profile.experience_years} years

Job: ${job.job_title} at ${job.employer_name}
Location: ${job.job_city}

Requirements: Keep it 200-250 words, highlight relevant skills, show enthusiasm.`;

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 400,
        temperature: 0.7
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Cover letter generation failed:', error.message);
      return null;
    }
  }

  /**
   * Generate personalized recruiter outreach email
   */
  async generateOutreachEmail(profile, job, recruiter, coverLetter) {
    const prompt = `Write a brief, professional email to recruiter:

To: ${recruiter.name} (${recruiter.position})
About: ${job.job_title} position at ${job.employer_name}
From: ${profile.full_name}

Keep it under 100 words. Be direct, professional, mention the position, highlight one key qualification.`;

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 200,
        temperature: 0.7
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Outreach email generation failed:', error.message);
      return null;
    }
  }

  /**
   * Store outreach data in Supabase
   */
  async storeOutreach({ userId, job, recruiter, coverLetter, outreachEmail }) {
    try {
      console.log('   📦 Storing outreach data...');
      
      const insertData = {
        user_id: userId,
        job_id: job.job_id,
        job_title: job.job_title,
        employer_name: job.employer_name,
        match_score: job.matchScore,
        recruiter_email: recruiter.email,
        recruiter_name: recruiter.name,
        recruiter_position: recruiter.position,
        recruiter_linkedin: recruiter.linkedin || null,
        cover_letter: coverLetter,
        outreach_message: outreachEmail,
        confidence_score: recruiter.confidence,
        status: 'pending',
        created_at: new Date().toISOString()
      };
      
      console.log('   Insert data prepared for:', recruiter.email);
      
      const { data, error } = await supabase
        .from('recruiter_outreach')
        .insert(insertData)
        .select();

      if (error) {
        console.error('   ❌ Database insert error:', error.message);
        console.error('   Error details:', error);
        return false;
      }
      
      console.log('   ✅ Successfully stored in database');
      return true;
    } catch (error) {
      console.error('   ❌ Failed to store outreach:', error.message);
      console.error('   Error stack:', error.stack);
      return false;
    }
  }

  /**
   * Get pipeline status and history
   */
  async getStatus(userId) {
    const { data, error } = await supabase
      .from('recruiter_outreach')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching status:', error);
      return null;
    }

    return {
      total: data.length,
      pending: data.filter(d => d.status === 'pending').length,
      sent: data.filter(d => d.status === 'sent').length,
      responded: data.filter(d => d.response_received).length,
      recent: data.slice(0, 5)
    };
  }
}

module.exports = CompletePipeline;