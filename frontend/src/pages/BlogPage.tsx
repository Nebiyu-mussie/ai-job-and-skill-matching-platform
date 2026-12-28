import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, X, Calendar, Clock, User, ChevronRight } from 'lucide-react';

interface Article {
  id: string;
  title: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  excerpt: string;
  content: string;
}

const articles: Article[] = [
  {
    id: '1',
    title: 'AI-Powered Resume Optimization: Standing Out Across Every Industry',
    author: 'AI Job Platform Team',
    date: 'December 2026',
    readTime: '8 min read',
    category: 'Career Development',
    excerpt: 'Learn how AI-powered semantic search is transforming hiring across banking, telecom, aviation, engineering, and business sectors in Ethiopia—and how to optimize your CV for better job matches.',
    content: `
# AI-Powered Resume Optimization: Standing Out Across Every Industry

The Ethiopian job market is evolving rapidly, with companies across banking, telecommunications, aviation, engineering, manufacturing, and business services adopting AI-powered recruitment tools. Understanding how these systems work can significantly improve your chances of landing your dream job—regardless of your industry.

## How AI Resume Screening Works

Modern applicant tracking systems (ATS) use natural language processing and semantic search to analyze resumes. Unlike traditional keyword matching, AI systems understand context, synonyms, and skill relationships across diverse professional fields.

### Key Optimization Strategies for All Industries

**1. Use Industry-Standard Terms**
Instead of generic descriptions like "worked on projects," use specific, role-relevant terms:
- **Banking:** "managed loan portfolios," "implemented KYC compliance," "processed foreign exchange transactions"
- **Telecom:** "configured network infrastructure," "managed subscriber billing systems," "troubleshot VoIP services"
- **Aviation:** "coordinated flight operations," "maintained safety compliance," "managed cargo logistics"
- **Engineering:** "designed structural systems," "conducted feasibility studies," "supervised construction projects"
- **Business/Admin:** "streamlined procurement processes," "managed vendor contracts," "coordinated executive schedules"

**2. Quantify Your Achievements**
AI systems prioritize measurable results across all fields:
- "Reduced loan processing time by 30% through workflow optimization"
- "Increased network uptime from 94% to 99.2% through proactive maintenance"
- "Managed flight schedules for 150+ weekly departures with 98% on-time performance"
- "Cut project costs by 2.5 million Birr through resource optimization"
- "Improved office efficiency by 40% through digital filing system implementation"

**3. Structure Matters**
Use clear section headers (Experience, Education, Skills, Certifications, Achievements) and consistent formatting. AI parsers across all industries rely on document structure to extract information accurately.

**4. Skills Section Optimization**
List both technical and soft skills relevant to your field:
- **Banking:** credit analysis, risk assessment, regulatory compliance, SAP, customer relationship management
- **Telecom:** network protocols, OSS/BSS systems, troubleshooting, vendor management
- **Aviation:** safety regulations, crew scheduling, IATA standards, logistics coordination
- **Engineering:** AutoCAD, project management, surveying, quality control, contract administration
- **Business:** Microsoft Office suite, procurement, budgeting, vendor negotiation, process improvement

**5. Ethiopian Context**
Highlight experience with Ethiopian institutions, local challenges you've solved, or understanding of the Ethiopian market. This demonstrates cultural fit and local expertise:
- Experience with Ethiopian banks (CBE, Dashen, Awash, etc.)
- Knowledge of Ethio Telecom systems or aviation operations at Bole International
- Understanding of Ethiopian construction standards or business regulations
- Fluency in Amharic, Oromiffa, or other local languages (note this explicitly!)

## Common Mistakes to Avoid

- Using tables or complex formatting that confuses parsers
- Embedding text in images (AI cannot read image text)
- Generic job descriptions without specific accomplishments or responsibilities
- Omitting relevant keywords from the job posting
- Inconsistent date formats or employment gaps without explanation
- Listing duties instead of achievements

## Testing Your Resume

Before submitting applications:
1. Run your CV through free ATS checkers online
2. Compare your listed skills and experience against job postings in your field
3. Ask peers or mentors in your industry for feedback
4. Test different formats (PDF is usually safest, but check job posting requirements)
5. Tailor your CV for each major application—highlight the most relevant experience

## The Future Across Ethiopian Industries

As Ethiopian companies modernize—from Commercial Bank of Ethiopia's digital transformation to Ethiopian Airlines' expansion, Ethio Telecom's 5G rollout, and the construction boom in Addis Ababa—AI-powered hiring is becoming standard. Early adopters who optimize their CVs now will have a significant competitive advantage.

Remember: AI screening is the first step. Your CV must pass the AI filter to reach human hiring managers, but it must also tell a compelling story that resonates with decision-makers in your field.

**Take Action Today:**
- Update your CV with specific, measurable achievements
- Add industry-standard terminology and certifications
- Quantify at least 3 major accomplishments with numbers or percentages
- Highlight relevant Ethiopian market experience
- Tailor your CV to each job you apply for

**Industry-Specific Resources:**
- **Banking/Finance:** Ethiopian Bankers Association, CPA certification programs
- **Telecom/IT:** Ethiopian ICT professionals network, vendor certifications (Cisco, Huawei)
- **Aviation:** IATA training programs, Ethiopian Civil Aviation Authority certifications
- **Engineering:** Ethiopian Engineering Federation, PMP certification
- **Business/Admin:** Local MBA programs, project management training

The Ethiopian economy is growing across all sectors. With an optimized CV that speaks the language of AI screening systems and human recruiters alike, you'll be well-positioned to capture exciting opportunities in Addis Ababa, regional cities, and beyond.
    `
  },
  {
    id: '2',
    title: 'Closing Skill Gaps: A Practical Guide for Ethiopian Professionals',
    author: 'AI Job Platform Team',
    date: 'December 2026',
    readTime: '10 min read',
    category: 'Skills & Learning',
    excerpt: 'Discover proven strategies to identify and close skill gaps holding back your career across banking, telecom, aviation, engineering, business, and other growing sectors in Ethiopia.',
    content: `
# Closing Skill Gaps: A Practical Guide for Ethiopian Professionals

Ethiopia's economy is experiencing unprecedented growth across multiple sectors. From digital transformation in banking to infrastructure expansion, aviation growth, telecom modernization, and business services, demand for skilled professionals is surging. However, many talented Ethiopians face skill gaps that prevent them from accessing top opportunities in their fields.

## Understanding Skill Gaps

A skill gap is the difference between the skills you currently have and the skills employers require. Across Ethiopian industries, common gaps include:

- **Banking & Finance**: digital banking platforms, data analytics, regulatory compliance (Basel III, AML), financial modeling
- **Telecommunications**: 5G network technology, cybersecurity, cloud infrastructure, IoT systems
- **Aviation**: modern flight management systems, safety management systems (SMS), IATA cargo standards
- **Engineering**: BIM (Building Information Modeling), project management software, sustainable design, advanced AutoCAD
- **Business & Administration**: advanced Excel/data analysis, ERP systems (SAP, Oracle), digital marketing, CRM platforms
- **Soft Skills (All Industries)**: English communication, presentation skills, leadership, project management

## Step 1: Identify Your Gaps

**Use Our Platform's Skill Gap Analysis**
Our AI-powered matching system compares your profile against job requirements across all industries and highlights missing skills. This data-driven approach eliminates guesswork.

**Analyze Job Postings**
Regularly review job postings for roles you aspire to in your industry. Create a spreadsheet tracking required skills, certifications, and qualifications—and their frequency across postings.

**Seek Mentor Feedback**
Connect with senior professionals in your field—whether through Ethiopian professional associations, LinkedIn, or local industry events. Ask them to review your skills honestly and identify what's holding you back from advancement.

**Common Skill Gaps by Industry:**

**Banking:** Core banking systems (Temenos, Finacle), credit risk analysis, mobile money platforms, compliance frameworks

**Telecom:** Network optimization tools, OSS/BSS platforms, vendor certifications (Huawei, Ericsson, Cisco), cybersecurity

**Aviation:** Revenue management systems, crew scheduling software, IATA DGR (Dangerous Goods), safety auditing

**Engineering:** Advanced CAD (Revit, Civil 3D), project scheduling (Primavera), environmental impact assessment, quality management

**Business/HR:** HRIS systems, payroll software, procurement platforms, business intelligence tools (Power BI, Tableau)

## Step 2: Prioritize High-Impact Skills

Not all skill gaps are equal. Prioritize based on:

**Market Demand**
In Ethiopia, digital literacy, data analysis, project management, and English fluency are highly sought after across ALL industries. Industry-specific technical skills (e.g., banking software, engineering tools) come next.

**Career Goals**
If you're targeting management roles, focus on leadership, strategic planning, and business communication. For technical advancement, prioritize software proficiency and certifications.

**Learning Curve**
Balance quick wins (Microsoft Office mastery, basic data analysis) with long-term investments (professional certifications, advanced degrees).

**Return on Investment**
Certifications like PMP (Project Management Professional), CPA (banking/finance), or vendor certifications (telecom/IT) often lead to immediate salary increases and promotions in Ethiopia.

## Step 3: Create a Learning Plan

**Structured Learning Path:**

**1. Foundations (Weeks 1-4)**
   - Identify your top 3 skill gaps from job postings
   - Find free or affordable courses (see Resources section)
   - Set a consistent study schedule (even 30 minutes daily helps)
   - Join professional communities for support

**2. Core Skills Development (Months 2-4)**
   - Complete online courses relevant to your field
   - Practice new skills through projects or volunteer work
   - Seek opportunities to apply skills in your current role
   - Document your progress and new competencies

**3. Advanced Proficiency (Months 5-6)**
   - Pursue professional certifications if relevant
   - Take on challenging projects that stretch your abilities
   - Mentor others to reinforce your own learning
   - Update your CV with new skills and achievements

**Time Allocation:**
- **Working professionals**: 5-10 hours/week (early mornings or evenings)
- **Intensive learning**: 15-20 hours/week (if between jobs or preparing for career transition)
- **Weekend learners**: Focus Saturdays/Sundays for deeper study

## Step 4: Hands-On Practice

**Apply Skills in Real Context**

**Banking/Finance:**
- Volunteer to assist with budget analysis in your current role
- Create financial models or dashboards for personal projects
- Practice case studies from online MBA programs

**Telecom/IT:**
- Set up home lab environments (use free virtual machines)
- Troubleshoot technical issues for friends/family
- Contribute to open-source projects or local tech communities

**Aviation:**
- Study IATA manuals and take practice assessments
- Shadow colleagues in different departments
- Analyze industry case studies from global aviation incidents

**Engineering:**
- Download free trials of professional software (AutoCAD, Revit)
- Design personal projects or volunteer for community infrastructure projects
- Join Ethiopian Engineering Federation workshops

**Business/Administration:**
- Take on additional responsibilities in your current role
- Create process improvement proposals for your organization
- Build dashboards or reports using free tools (Google Sheets, Power BI)

**Ethiopian Context Projects**
Stand out by demonstrating skills relevant to Ethiopia:
- Financial analysis of Ethiopian market sectors
- Process improvement plans for local organizations
- Infrastructure proposals addressing Ethiopian needs
- Market research on Ethiopian consumer behavior
- Translation/localization projects (Amharic business documents)

## Step 5: Get Feedback and Iterate

**Professional Networks**
Share your progress with colleagues and mentors. Join Ethiopian professional associations:
- Ethiopian Bankers Association
- Ethiopian Engineering Federation  
- Ethiopian Chamber of Commerce
- Local industry WhatsApp/Telegram groups

**Practical Application**
Volunteer for stretch assignments at work that require your new skills. Even if you're not fully proficient, hands-on experience accelerates learning.

**Certifications and Validation**
When ready, pursue recognized certifications:
- **Banking/Finance:** CPA, CFA, ACCA
- **Project Management:** PMP, PRINCE2
- **IT/Telecom:** CompTIA, Cisco CCNA, Microsoft certifications
- **Business:** MBA, professional diplomas
- **Language:** TOEFL, IELTS (for English proficiency)

## Overcoming Common Challenges in Ethiopia

**Limited Training Access**
Many certifications and courses are available online. Use platforms like Coursera, edX, Udemy, LinkedIn Learning. Many offer financial aid or affordable pricing during sales.

**High Course Costs**
Prioritize free resources first: YouTube tutorials, free trials, open courseware from universities. Apply for scholarships (Coursera Financial Aid, company sponsorship programs).

**Internet Connectivity**
Download course materials for offline study when you have good connection. Many platforms (Udemy, LinkedIn Learning) allow offline viewing. Use cafés or coworking spaces with reliable WiFi for intensive study sessions.

**Balancing Work and Learning**
Start small: commit to 30 minutes daily instead of trying to study for hours sporadically. Wake up one hour earlier, or use lunch breaks. Consistency beats intensity.

**Language Barriers**
If English proficiency is a gap, make it your first priority. English is essential for career advancement across all sectors in Ethiopia. Practice daily: read English news, watch English videos, speak with colleagues.

**Imposter Syndrome**
Everyone starts as a beginner. Senior professionals in Ethiopia's top banks, airlines, and companies all learned their skills over time. Don't let fear of "not knowing enough" prevent you from starting.

## Resources for Ethiopian Professionals

**Free/Affordable Online Learning:**

**General Skills:**
- Coursera (financial aid available for most courses)
- edX (audit courses for free, pay only for certificates)
- YouTube (thousands of professional tutorials)
- LinkedIn Learning (free trial, then affordable monthly)

**Industry-Specific:**
- **Banking/Finance:** Khan Academy (finance basics), Investopedia, World Bank Open Learning Campus
- **Business/Admin:** Harvard Business Review articles, Google Digital Garage, HubSpot Academy
- **Engineering:** Autodesk free student licenses, Coursera engineering specializations
- **Project Management:** PMI resources, free PMP prep courses on YouTube
- **Language:** Duolingo, BBC Learning English, ESL Pod

**Ethiopian Professional Communities:**
- Ethiopian Bankers Association events and training
- Ethiopian Chamber of Commerce networking sessions
- Local university continuing education programs
- Industry-specific Telegram and WhatsApp groups
- LinkedIn Ethiopian professional networks

**Certification Scholarships:**
Many employers in Ethiopia sponsor certifications for high-performing employees. Discuss professional development with your manager.

## Measuring Progress

Track your skill development monthly:
- Complete courses and earn certificates ✓
- Apply new skills successfully in work projects ✓
- Receive positive feedback from supervisors or clients ✓
- Get interview callbacks for stretch roles ✓
- Note salary/promotion discussions based on new skills ✓

**Review every 3 months:**
- Are you closer to qualifying for target jobs?
- Has your confidence in your abilities increased?
- Have you received recognition for your new skills?
- Are you ready to pursue the next skill in your plan?

## Conclusion

Closing skill gaps is a marathon, not a sprint. Ethiopian professionals who commit to continuous learning will find abundant opportunities across our growing economy—from banking and telecom to aviation, engineering, business services, and beyond.

**Your Action Plan This Week:**
1. List 5 job postings for your target role and identify the top 3 required skills you lack
2. Choose ONE skill to focus on this month
3. Find a free or affordable course and enroll today
4. Set a consistent daily or weekly study schedule
5. Tell a mentor or colleague about your goal for accountability

**Remember**: Employers across Ethiopia—whether Commercial Bank of Ethiopia, Ethiopian Airlines, Ethio Telecom, construction firms, or private businesses—are actively seeking skilled professionals. The question isn't whether opportunities exist. The question is: are you building the skills to seize them?

Close those gaps, and unlock your full career potential. Ethiopia's economy needs your talent.
    `
  },
  {
    id: '3',
    title: 'Mastering Job Interviews: A Complete Guide for Ethiopian Candidates',
    author: 'AI Job Platform Team',
    date: 'December 2026',
    readTime: '12 min read',
    category: 'Interview Prep',
    excerpt: 'Comprehensive guide to preparing for and excelling in job interviews across all industries—tailored for the Ethiopian job market and top employers.',
    content: `
# Mastering Job Interviews: A Complete Guide for Ethiopian Candidates

Landing a great job in Ethiopia's competitive market requires more than qualifications—you must excel in interviews. Whether you're applying to banks, telecom companies, airlines, engineering firms, NGOs, or business organizations, mastering interviews is crucial for career advancement.

## Understanding the Ethiopian Interview Landscape

**Large Ethiopian Institutions (Banks, Airlines, Telecom, Government)**
- Formal interview processes with multiple rounds
- Focus on competency-based questions and cultural fit
- May assess technical knowledge relevant to the role
- Interviews often conducted in English, sometimes Amharic
- Strong emphasis on professionalism and communication skills

**Private Sector & Multinationals**
- Structured behavioral interviews using STAR method
- Role-specific technical or case study assessments
- Fast-paced decision-making (fewer rounds)
- Exclusively English in multinational companies
- Focus on results, problem-solving, and adaptability

**SMEs and Startups**
- More casual, conversational interview style
- Emphasis on flexibility and willingness to learn
- May assess multiple skill areas in one interview
- Cultural fit and attitude often weigh heavily

## The Three Pillars of Job Interviews

### 1. Behavioral & Competency Questions

Ethiopian employers across all industries value behavioral competencies. Prepare STAR (Situation, Task, Action, Result) stories for common questions:

**Common Behavioral Questions:**

**"Tell me about a time you faced a challenge at work"**
Strong Answer: "At [Ethiopian Organization], we faced delays in our procurement process that affected project timelines. I analyzed the bottlenecks, proposed a digital approval system, coordinated with IT to implement it, and reduced approval time from 2 weeks to 3 days. This improved our project delivery rate by 40%."

**"Describe a situation where you worked in a team"**
Highlight cross-functional collaboration common in Ethiopian workplaces (working with different departments, managing diverse perspectives, navigating hierarchy respectfully).

**"Why do you want to work here?"**
Research the organization! Mention specific Ethiopian market challenges they're solving, their reputation, or their contribution to Ethiopia's development. Show genuine interest.

**"How do you handle pressure and tight deadlines?"**
Provide concrete examples with measurable outcomes. Ethiopian employers value resilience and composure under pressure.

**Ethiopian Cultural Nuances:**
- Emphasize respect for hierarchy and experience
- Highlight community contribution and teamwork
- Show understanding of local business context and challenges
- Demonstrate commitment to Ethiopia's economic development
- Balance confidence with humility

### 2. Role-Specific Technical/Functional Questions

Depending on your field, expect questions testing your technical knowledge or functional expertise:

**Banking & Finance:**
- Risk assessment scenarios
- Regulatory compliance knowledge (National Bank of Ethiopia guidelines)
- Financial analysis and credit evaluation
- Customer service case studies

**Telecom & IT:**
- Network troubleshooting scenarios
- System configuration questions
- Cybersecurity best practices
- Vendor management and technical support

**Aviation:**
- Safety protocols and emergency procedures
- IATA regulations and compliance
- Operational efficiency scenarios
- Customer service excellence examples

**Engineering:**
- Technical problem-solving (structural, mechanical, electrical depending on specialization)
- Project management and budgeting
- Quality control and compliance with Ethiopian standards
- Site management and safety protocols

**Business/Admin/HR:**
- Process improvement scenarios
- Conflict resolution examples
- Budget management and cost optimization
- Policy development and implementation

**Preparation Tips:**
- Review job description carefully and identify key technical areas
- Study industry-specific regulations relevant to Ethiopia
- Prepare examples demonstrating your technical/functional expertise
- Be ready to explain complex concepts in simple terms

### 3. Communication & Presentation Skills

Ethiopian employers highly value clear communication, especially in English:

**English Proficiency:**
Most professional roles in Ethiopia require strong English communication. Practice:
- Speaking clearly and confidently
- Using professional vocabulary
- Avoiding filler words ("um," "like," "you know")
- Listening actively and responding appropriately

**Presentation Skills:**
Some interviews include presentations. Best practices:
- Structure clearly: Introduction → Body → Conclusion
- Use simple, clean slides (avoid overcrowding)
- Make eye contact and engage the audience
- Stay within time limits
- Anticipate questions and prepare answers

**Professional Demeanor:**
- Dress formally (business attire is standard across Ethiopian professional settings)
- Arrive 15-20 minutes early (account for Addis traffic or regional travel)
- Bring printed copies of your CV, certificates, and references
- Maintain positive body language (smile, sit upright, avoid fidgeting)
- Show enthusiasm and genuine interest

## Week-by-Week Preparation Plan

**Week 1-2: Research & Story Preparation**
- Research the organization thoroughly (history, values, recent news)
- Identify 5-7 STAR stories covering different competencies
- Write out full stories, then practice telling them naturally
- Review job description and match your experience to requirements

**Week 3-4: Technical/Functional Review**
- Refresh technical knowledge relevant to your field
- Review Ethiopian industry regulations and standards
- Practice case studies or problem-solving scenarios
- Prepare questions to ask the interviewer (shows genuine interest)

**Week 5-6: Mock Interviews**
- Schedule mock interviews with mentors or peers
- Record yourself and review for improvement
- Practice common questions until answers feel natural (not memorized)
- Get feedback on body language and communication style

**Week 7-8: Final Polish**
- Review company research and update talking points
- Prepare 3-5 thoughtful questions to ask interviewers
- Plan interview day logistics (transport, documents, attire)
- Practice positive self-talk and confidence-building

## Common Interview Mistakes to Avoid

1. **Arriving unprepared**
   - Not researching the organization or role
   - Unable to explain why you want this specific job

2. **Poor communication**
   - Speaking too quietly or using unprofessional language
   - Giving yes/no answers without elaboration
   - Interrupting the interviewer

3. **Negativity about past employers**
   - Criticizing previous organizations or managers
   - Blaming others for failures

4. **Lack of specific examples**
   - Giving generic answers without concrete situations
   - Unable to quantify achievements

5. **Not asking questions**
   - Shows lack of interest in the role or organization

6. **Cultural missteps**
   - Being overly casual or disrespectful of hierarchy
   - Not greeting everyone appropriately
   - Checking phone during interview

## Resources for Ethiopian Job Seekers

**Interview Preparation:**
- YouTube: "STAR method interview questions"
- LinkedIn Learning: "Interview skills" courses
- Glassdoor: Company reviews and interview experiences
- Local career centers at universities

**Professional Networking:**
- LinkedIn Ethiopian professional groups
- Industry-specific associations (Bankers Association, Chamber of Commerce, etc.)
- University alumni networks
- Professional mentors in your field

**English Communication:**
- BBC Learning English (free online resource)
- Toastmasters clubs in Addis Ababa
- Online conversation practice (iTalki, HelloTalk)
- Reading Ethiopian professional publications in English

## Day-of-Interview Checklist

**Documents to Bring:**
- Multiple printed copies of your CV
- Academic certificates and professional certifications
- Reference letters
- National ID
- Portfolio or work samples (if applicable)

**Practical Preparations:**
- Professional attire (conservative, clean, well-fitted)
- Arrive 15-20 minutes early
- Turn off phone or set to silent
- Bring notebook and pen for taking notes
- Have backup transport plan (Addis traffic can be unpredictable)

**Mental Preparation:**
- Get 7-8 hours of sleep
- Eat a good breakfast
- Review key talking points one final time
- Practice positive affirmations
- Remember: interviews are conversations, not interrogations

## After the Interview

**Immediate Follow-Up:**
- Send thank-you email within 24 hours (if you have interviewer's email)
- Mention specific points discussed to show attentiveness
- Reiterate your strong interest in the role
- Keep it brief and professional

**Learn from Every Interview:**
- Note questions you struggled with and prepare better answers
- Reflect on what went well and what needs improvement
- If rejected, politely request feedback (some organizations provide it)
- Continue applying—each interview makes you stronger

**Stay Professional:**
- Don't badmouth the organization if rejected
- Maintain connections on LinkedIn
- Keep the door open for future opportunities
- Share insights with your network to help others

## Industry-Specific Tips

**Banking & Finance:** Demonstrate understanding of Ethiopian banking regulations, digital transformation initiatives (like mobile banking), and financial inclusion goals.

**Telecom & IT:** Show awareness of Ethiopia's digital infrastructure expansion, 5G rollout, and cybersecurity challenges.

**Aviation:** Highlight safety-first mindset, customer service excellence, and understanding of Ethiopian Airlines' global reputation.

**Engineering:** Emphasize project management skills, budget consciousness, and familiarity with Ethiopian construction/engineering standards.

**NGO & Development:** Demonstrate passion for Ethiopia's development, community impact, and understanding of donor requirements.

**Business/Admin:** Show process improvement mindset, attention to detail, and ability to work across departments.

## Conclusion

Job interviews are challenging but entirely conquerable. Ethiopian professionals who prepare systematically, understand cultural expectations, and practice consistently will excel across all industries.

**Your Action Plan This Week:**
1. Research 3 organizations you want to work for
2. Write 5 STAR stories covering different competencies
3. Practice telling your stories aloud (record yourself!)
4. Schedule a mock interview with a mentor or friend
5. Update your interview outfit and ensure it's clean and professional

Ethiopia's economy is growing across banking, telecom, aviation, engineering, NGOs, and business services. Master interviews, and you'll unlock opportunities at leading organizations—both Ethiopian and international.

**Remember:** Every senior professional in Ethiopia's top organizations once sat nervously in their first interview. Your turn is coming. Prepare well, stay confident, and showcase the talent and professionalism that will contribute to Ethiopia's continued growth.

Good luck, and may your answers be as strong as your qualifications! 🚀
    `
  }
];

export default function BlogPage() {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 mb-6">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">Career Insights Hub</h1>
            <div className="w-20 h-1 bg-gradient-to-r from-brand-500 to-purple-600 mx-auto rounded-full mb-6"></div>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Practical guides and career insights for job seekers across every industry in Ethiopia
            </p>
          </div>

          {/* Articles Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {articles.map((article, index) => (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer group"
                onClick={() => setSelectedArticle(article)}
              >
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2.5 py-1 bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-full text-xs font-semibold">
                      {article.category}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-foreground mb-3 line-clamp-2 group-hover:text-brand-500 transition-colors">
                    {article.title}
                  </h3>
                  
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {article.excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{article.date}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{article.readTime}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center text-brand-500 dark:text-brand-400 text-sm font-medium group-hover:gap-2 transition-all">
                    Read More
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Article Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedArticle(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="bg-card border border-border rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-brand-500" />
                  <span className="font-semibold text-foreground">{selectedArticle.category}</span>
                </div>
                <button
                  onClick={() => setSelectedArticle(null)}
                  className="p-2 hover:bg-muted rounded-lg transition-colors"
                  aria-label="Close article"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="overflow-y-auto max-h-[calc(90vh-80px)] px-6 py-8">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8 pb-6 border-b border-border">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{selectedArticle.author}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{selectedArticle.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{selectedArticle.readTime}</span>
                  </div>
                </div>

                <div className="prose prose-slate dark:prose-invert max-w-none">
                  {selectedArticle.content.split('\n').map((paragraph, index) => {
                    if (paragraph.trim().startsWith('# ')) {
                      return <h1 key={index} className="text-3xl font-bold mt-8 mb-4">{paragraph.replace('# ', '')}</h1>;
                    }
                    if (paragraph.trim().startsWith('## ')) {
                      return <h2 key={index} className="text-2xl font-bold mt-6 mb-3">{paragraph.replace('## ', '')}</h2>;
                    }
                    if (paragraph.trim().startsWith('### ')) {
                      return <h3 key={index} className="text-xl font-semibold mt-4 mb-2">{paragraph.replace('### ', '')}</h3>;
                    }
                    if (paragraph.trim().startsWith('**') && paragraph.trim().endsWith('**')) {
                      return <p key={index} className="font-bold mt-4 mb-2">{paragraph.replace(/\*\*/g, '')}</p>;
                    }
                    if (paragraph.trim().startsWith('- ')) {
                      // Handle inline bold within list items
                      const content = paragraph.replace('- ', '');
                      const parts = content.split(/(\*\*.*?\*\*)/g);
                      return (
                        <li key={index} className="ml-4 mb-2">
                          {parts.map((part, i) => 
                            part.startsWith('**') && part.endsWith('**') 
                              ? <strong key={i}>{part.replace(/\*\*/g, '')}</strong>
                              : part
                          )}
                        </li>
                      );
                    }
                    if (paragraph.trim() === '') {
                      return <br key={index} />;
                    }
                    // Handle inline bold in paragraphs
                    if (paragraph.includes('**')) {
                      const parts = paragraph.split(/(\*\*.*?\*\*)/g);
                      return (
                        <p key={index} className="mb-4 leading-relaxed">
                          {parts.map((part, i) => 
                            part.startsWith('**') && part.endsWith('**')
                              ? <strong key={i}>{part.replace(/\*\*/g, '')}</strong>
                              : part
                          )}
                        </p>
                      );
                    }
                    return <p key={index} className="mb-4 leading-relaxed">{paragraph}</p>;
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
