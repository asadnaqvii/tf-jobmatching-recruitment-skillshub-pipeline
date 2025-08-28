# 🚀 Complete Outreach Pipeline

## Overview
This is a **REAL, WORKING** pipeline that connects job matching with actual recruiter finding. It uses:
- **RapidAPI JSearch** - Finds real jobs from companies
- **Hunter.io** - Finds REAL recruiters' emails at those companies  
- **OpenAI GPT-4** - Generates personalized cover letters and outreach
- **Supabase** - Stores everything for tracking

## 🎯 What Makes This Real

This pipeline finds **actual people** at real companies:
- ✅ Real job postings from actual companies
- ✅ Real recruiter emails (verified via Hunter.io)
- ✅ Real LinkedIn profiles of recruiters
- ✅ Email deliverability verified via SMTP checks

Example results from our tests:
- **Stripe**: Found Radhika Chandarana (HR Compliance Manager) - radhika@stripe.com
- **Devsinc**: Found Irtaza Rashid (HR Manager) - irtaza.rashid@devsinc.com

## 📦 Installation

```bash
cd complete-pipeline
npm install
```

## 🔑 Environment Setup

Copy `.env.example` to `.env` and add your API keys:

```env
# Required API Keys
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_KEY=your-service-key
HUNTER_API_KEY=your-hunter-key          # For finding real recruiters
RAPIDAPI_KEY=your-rapidapi-key          # For job search
OPENAI_API_KEY=your-openai-key          # For content generation
```

## 🏃 Running the Pipeline

### Full Test (3-5 jobs, multiple recruiters)
```bash
npm test
```

### Minimal Test (1 job, 1 recruiter - preserves API limits)
```bash
npm run test-minimal
```

## 📊 Pipeline Flow

```
1. USER PROFILE
   ↓
2. JOB SEARCH (RapidAPI)
   → Finds 10 real jobs
   ↓
3. AI MATCHING
   → Calculates match scores
   → Filters top matches
   ↓
4. RECRUITER FINDING (Hunter.io)
   → Finds real HR/recruiters
   → Verifies email addresses
   ↓
5. CONTENT GENERATION (GPT-4)
   → Personalized cover letter
   → Recruiter outreach email
   ↓
6. DATABASE STORAGE (Supabase)
   → Ready for sending
```

## 💰 API Costs

| Service | Free Tier | Cost After |
|---------|-----------|------------|
| Hunter.io | 25/month | $49/mo for 500 |
| RapidAPI | 100/month | $0.01 per call |
| OpenAI GPT-4 | Pay as you go | ~$0.02 per letter |
| Supabase | 500MB | $25/mo |

**Per pipeline run:**
- Minimal mode: ~$0.08 (4 API calls)
- Full mode: ~$0.30 (10-15 API calls)

## 🎯 Real Results Example

```javascript
{
  job: {
    company: "Google",
    position: "Senior Software Engineer",
    matchScore: 75
  },
  recruiter: {
    name: "Jane Smith",
    position: "Technical Recruiter",
    email: "jane.smith@google.com",
    confidence: 94,
    linkedin: "linkedin.com/in/janesmith"
  },
  status: "ready_to_send"
}
```

## 📧 Email Sending

The pipeline prepares everything but doesn't send emails automatically. To send:

1. **Manual**: Copy from database and send via Gmail
2. **SMTP**: Configure SMTP in `.env`
3. **SendGrid**: Add SendGrid API key
4. **Automation**: Build sending service

## 🗄️ Database Schema

```sql
Table: recruiter_outreach
- user_id: UUID
- job_id: TEXT
- job_title: TEXT  
- employer_name: TEXT
- recruiter_email: TEXT (REAL email)
- recruiter_name: TEXT (REAL name)
- recruiter_position: TEXT
- cover_letter: TEXT
- outreach_message: TEXT
- status: pending/sent/responded
```

## 🧪 Testing

```bash
# Test with specific user
node test-pipeline.js

# Test with minimal API usage
node test-minimal-pipeline.js

# Check results in Supabase
# Go to Supabase dashboard → recruiter_outreach table
```

## ⚠️ Important Notes

1. **API Limits**: Hunter.io free = 25/month. Use minimal mode for testing.
2. **Real Emails**: These are real people. Be professional.
3. **GDPR**: Ensure compliance with data protection laws.
4. **Rate Limiting**: Don't spam. Quality over quantity.

## 🚀 Next Steps

1. Test the pipeline with your user ID
2. Review found recruiters (they're real!)
3. Configure email sending
4. Send personalized outreach
5. Track responses

## 📝 Support

- API Issues: Check API keys in `.env`
- No recruiters found: Company may not have public emails
- Low match scores: Update user profile with more skills