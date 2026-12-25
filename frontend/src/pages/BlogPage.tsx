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
    title: 'AI-Powered Resume Optimization: Standing Out in the Ethiopian Tech Market',
    author: 'AI Job Platform Team',
    date: 'December 2024',
    readTime: '8 min read',
    category: 'Career Development',
    excerpt: 'Learn how AI-powered semantic search is changing resume screening in Ethiopia and how to optimize your resume for better job matches.',
    content: `
# AI-Powered Resume Optimization: Standing Out in the Ethiopian Tech Market

The Ethiopian tech job market is evolving rapidly, with more companies adopting AI-powered recruitment tools. Understanding how these systems work can significantly improve your chances of landing your dream job.

## How AI Resume Screening Works

Modern applicant tracking systems (ATS) use natural language processing and semantic search to analyze resumes. Unlike traditional keyword matching, AI systems understand context, synonyms, and skill relationships.

### Key Optimization Strategies

**1. Use Industry-Standard Terms**
Instead of generic descriptions like "worked on projects," use specific terms like "implemented RESTful APIs" or "deployed Docker containers." AI systems recognize these technical terms and match them with job requirements.

**2. Quantify Your Achievements**
AI systems prioritize measurable results. Transform "improved application performance" to "reduced API response time by 40% through query optimization and Redis caching."

**3. Structure Matters**
Use clear section headers (Experience, Education, Skills, Projects) and consistent formatting. AI parsers rely on document structure to extract information accurately.

**4. Skills Section Optimization**
List both technical skills (React, TypeScript, MongoDB) and soft skills (team leadership, agile methodologies). Include proficiency levels when relevant (e.g., "Advanced React with 4+ years experience").

**5. Ethiopian Context**
Highlight experience with local companies, Ethiopian tech communities, or region-specific challenges you've solved. This demonstrates cultural fit and local market understanding.

## Common Mistakes to Avoid

- Using tables or complex formatting that confuses parsers
- Embedding text in images (AI cannot read image text)
- Generic job descriptions without specific technologies
- Omitting relevant keywords from the job posting
- Inconsistent date formats or missing employment dates

## Testing Your Resume

Before submitting applications:
1. Run your resume through free ATS checkers
2. Compare your skills against job postings
3. Ask peers in the Ethiopian tech community for feedback
4. Test different formats (PDF vs DOCX)

## The Future in Ethiopia

As Ethiopian tech companies grow, AI-powered hiring will become standard. Early adopters who optimize their resumes now will have a significant competitive advantage in the job market.

Remember: AI screening is the first step. Your resume must pass the AI filter to reach human recruiters, but it must also tell a compelling story that resonates with hiring managers.

**Take Action Today:**
- Update your resume with specific technical terms
- Quantify at least 3 major achievements
- Add relevant keywords from your target job postings
- Get feedback from peers in the Ethiopian developer community

The Ethiopian tech ecosystem is thriving. With an optimized resume, you'll be well-positioned to capture exciting opportunities in Addis Ababa and beyond.
    `
  },
  {
    id: '2',
    title: 'Closing Skill Gaps: A Practical Guide for Ethiopian Software Engineers',
    author: 'AI Job Platform Team',
    date: 'December 2024',
    readTime: '10 min read',
    category: 'Skills & Learning',
    excerpt: 'Discover proven strategies to identify and close skill gaps that are holding back your tech career in Ethiopia\'s growing software industry.',
    content: `
# Closing Skill Gaps: A Practical Guide for Ethiopian Software Engineers

Ethiopia's software industry is experiencing unprecedented growth. From fintech startups in Addis Ababa to international outsourcing firms, demand for skilled developers is surging. However, many talented Ethiopian engineers face skill gaps that prevent them from accessing top opportunities.

## Understanding Skill Gaps

A skill gap is the difference between the skills you currently have and the skills employers require. In Ethiopia's tech market, common gaps include:

- **Cloud Technologies**: AWS, Azure, or Google Cloud
- **Modern Frameworks**: React, Next.js, or Flutter
- **DevOps Practices**: CI/CD, Docker, Kubernetes
- **System Design**: Scalability and architecture patterns
- **Soft Skills**: Communication, teamwork, agile methodologies

## Step 1: Identify Your Gaps

**Use Our Platform's Skill Gap Analysis**
Our AI-powered matching system compares your profile against job requirements and highlights missing skills. This data-driven approach eliminates guesswork.

**Analyze Job Postings**
Regularly review job postings for roles you aspire to. Create a spreadsheet tracking required skills and their frequency across postings.

**Seek Mentor Feedback**
Connect with senior engineers in Ethiopian tech communities (EthioTech, Addis Software, local meetups). Ask them to review your skills honestly.

## Step 2: Prioritize High-Impact Skills

Not all skill gaps are equal. Prioritize based on:

**Market Demand**
In Ethiopia, cloud skills (AWS/Azure), mobile development (Flutter/React Native), and backend frameworks (Node.js, Django) are highly sought after.

**Career Goals**
If you're targeting fintech roles, focus on payment integration APIs, security best practices, and financial domain knowledge.

**Learning Curve**
Balance quick wins (Git, Docker basics) with long-term investments (system design, AWS certification).

## Step 3: Create a Learning Plan

**Structured Learning Path:**

1. **Foundations (Weeks 1-4)**
   - Complete freeCodeCamp JavaScript courses
   - Build 3 small projects to reinforce basics
   - Join Ethiopian developer Telegram groups for peer support

2. **Core Skills (Months 2-4)**
   - Udemy: "React - The Complete Guide" or "Node.js Developer Course"
   - Build a full-stack project (e.g., expense tracker, job board clone)
   - Contribute to Ethiopian open-source projects on GitHub

3. **Advanced Topics (Months 5-6)**
   - AWS Certified Developer course (Coursera/A Cloud Guru)
   - System design fundamentals (educative.io)
   - Deploy projects to cloud hosting (Vercel, AWS, Railway)

**Time Allocation:**
- 10-15 hours/week for working professionals
- 25-30 hours/week for intensive learning

## Step 4: Hands-On Practice

**Build Real Projects**
Theory alone won't close skill gaps. Build:
- A REST API with authentication (Node.js + MongoDB)
- A responsive dashboard (React + TypeScript)
- A deployed full-stack app (use Railway or Vercel free tier)

**Ethiopian Context Projects**
Stand out by building projects relevant to Ethiopia:
- Ride-sharing app UI (clone Ride or ZayRide)
- Amharic NLP tool or chatbot
- Mobile money integration (Telebirr/CBE Birr mockup)
- Agricultural marketplace UI

**Open Source Contributions**
Contributing to open-source projects demonstrates real-world coding skills and exposes you to production codebases.

## Step 5: Get Feedback and Iterate

**Code Reviews**
Share your projects in Ethiopian dev communities and request feedback. Consider pair programming sessions with peers.

**Mock Interviews**
Practice technical interviews with friends or use platforms like Pramp. Focus on explaining your thought process clearly.

**Portfolio Updates**
Regularly update your portfolio website and GitHub. Write brief case studies explaining your project decisions.

## Overcoming Common Challenges

**Limited Internet Access**
Download courses and documentation for offline use. Many Udemy courses offer downloadable content.

**High Course Costs**
Prioritize free resources (freeCodeCamp, YouTube, official docs). Use scholarship opportunities (Coursera Financial Aid, Udacity scholarships).

**Balancing Work and Learning**
Start small: commit to 1 hour daily instead of trying to study 4 hours sporadically. Consistency beats intensity.

**Imposter Syndrome**
Remember: Every senior engineer was once a beginner. Ethiopia's tech community is supportive—don't hesitate to ask questions.

## Resources for Ethiopian Engineers

**Free Learning Platforms:**
- freeCodeCamp (comprehensive JavaScript, React, Node.js)
- MDN Web Docs (best JavaScript reference)
- Official framework docs (React, Next.js, Django)

**Affordable Courses:**
- Udemy (wait for sales, courses often $10-15)
- Coursera (financial aid available)
- YouTube (Traversy Media, Net Ninja, Academind)

**Local Communities:**
- Ethiopian Developers Telegram groups
- Addis Software meetups
- EthioTech conferences and workshops

## Measuring Progress

Track your skill development:
- Complete courses and projects (checkmarks motivate!)
- Apply to 5 stretch jobs monthly (jobs requiring 1-2 skills you're learning)
- Note improvements in interview feedback
- Monitor profile views on our platform after updating skills

## Conclusion

Closing skill gaps is a marathon, not a sprint. Ethiopian software engineers who commit to continuous learning will find abundant opportunities in our growing tech ecosystem.

**Your Action Plan This Week:**
1. Use our Skill Gap Analysis tool to identify your top 3 gaps
2. Choose ONE skill to focus on this month
3. Enroll in a relevant course or start a project
4. Join one Ethiopian developer community for support

The Ethiopian tech industry needs your talent. Close those gaps, and unlock your full career potential.
    `
  },
  {
    id: '3',
    title: 'Mastering Technical Interviews: An Ethiopian Software Engineer\'s Handbook',
    author: 'AI Job Platform Team',
    date: 'December 2024',
    readTime: '12 min read',
    category: 'Interview Prep',
    excerpt: 'Comprehensive guide to preparing for and excelling in technical interviews, tailored for the Ethiopian tech job market.',
    content: `
# Mastering Technical Interviews: An Ethiopian Software Engineer's Handbook

Landing a software engineering job in Ethiopia's competitive tech market requires more than just coding skills. Technical interviews are the gatekeeper—and mastering them is crucial for career advancement.

## Understanding the Ethiopian Interview Landscape

**Local Companies (Ethiopian Startups, Banks, Telecom)**
- Focus on practical problem-solving
- Expect questions about local tech challenges (connectivity, mobile payments)
- Cultural fit and communication skills highly valued
- May conduct interviews in Amharic or English

**International Companies (Outsourcing Firms, Remote Positions)**
- Standard LeetCode-style algorithm questions
- System design for senior roles
- Behavioral questions using STAR method
- Exclusively English interviews

## The Four Pillars of Technical Interviews

### 1. Data Structures & Algorithms

**Core Topics to Master:**

**Arrays & Strings**
- Two-pointer technique
- Sliding window patterns
- String manipulation (crucial for Amharic text processing questions)

**Linked Lists**
- Reverse, detect cycles, merge sorted lists
- Practice drawing linked list operations on paper

**Trees & Graphs**
- Binary search trees (BST operations)
- Tree traversals (inorder, preorder, postorder)
- BFS and DFS for graphs

**Hash Tables**
- Frequency counting problems
- Two-sum variations

**Recommended Practice:**
- Start with LeetCode Easy problems (50 problems)
- Progress to Medium (100 problems)
- Focus on patterns, not memorization

**Ethiopian Context:**
During interviews with local companies, you might encounter practical problems like "design an algorithm to route Ride drivers efficiently in Addis Ababa traffic" or "optimize telecom customer data lookups."

### 2. System Design

**For Junior Roles:**
- Design simple systems (URL shortener, chat app)
- Understand basic concepts: load balancing, caching, databases

**For Senior Roles:**
- Design scalable systems (ride-sharing backend, payment platform)
- CAP theorem, consistency models
- Database sharding and replication

**Ethiopian-Specific Scenarios:**

**E-Commerce Platform**
"Design an e-commerce platform for Ethiopian markets with:
- Mobile-first design (high mobile usage)
- Offline support (unreliable connectivity)
- Multiple payment methods (CBE Birr, Telebirr, cash on delivery)"

**Banking System**
"Design a system for Ethiopian banks with:
- Branch synchronization (many branches across the country)
- Low-bandwidth optimization
- Amharic language support"

**Key System Design Steps:**
1. Clarify requirements (ask questions!)
2. Estimate scale (users, requests/sec, data volume)
3. High-level design (draw components: clients, servers, databases)
4. Deep dive into critical components
5. Discuss trade-offs (consistency vs availability)

### 3. Behavioral Questions

Ethiopian companies strongly value cultural fit and soft skills. Prepare STAR (Situation, Task, Action, Result) stories for:

**Common Questions:**

**"Tell me about a challenging project"**
Good Answer: "At [Ethiopian Company], we faced frequent power outages affecting our servers. I researched solutions, proposed migrating critical services to cloud (AWS), implemented automated backups, and reduced downtime from 10 hours/month to under 1 hour. This saved the company [amount] in lost revenue."

**"Describe a time you worked in a team"**
Highlight cross-functional collaboration common in Ethiopian companies (working with sales, ops, non-technical staff).

**"Why do you want to work here?"**
Research the company! Mention specific Ethiopian tech challenges they're solving or their impact on the local market.

**Ethiopian Cultural Nuances:**
- Emphasize respect for hierarchy and experience
- Highlight community contribution (mentoring juniors)
- Show understanding of local business context
- Demonstrate commitment to growing Ethiopia's tech ecosystem

### 4. Coding Assessments

**Live Coding:**
- Think aloud! Explain your thought process
- Start with brute force, then optimize
- Ask clarifying questions
- Test your code with examples

**Take-Home Projects:**
- Treat as production code (clean, documented, tested)
- README with setup instructions
- Deploy if possible (Vercel, Netlify)
- Explain trade-offs in comments

## Week-by-Week Preparation Plan

**Week 1-2: Foundations**
- Review data structures (arrays, linked lists, trees)
- Solve 3 LeetCode Easy problems daily
- Practice explaining solutions aloud

**Week 3-4: Patterns**
- Focus on common patterns (two pointers, sliding window, BFS/DFS)
- Solve 2 Easy + 1 Medium daily
- Watch system design videos (Gaurav Sen, System Design Interview on YouTube)

**Week 5-6: Mock Interviews**
- Schedule mock interviews with peers
- Join Ethiopian dev community interview prep groups
- Practice behavioral questions

**Week 7-8: Final Polish**
- Review mistakes from previous weeks
- Solve medium problems without hints
- Prepare questions to ask interviewers

## Technical Interview Mistakes to Avoid

1. **Jumping into coding without clarifying**
   - Always ask about input constraints, edge cases
   
2. **Silence during problem-solving**
   - Interviewers want to see your thinking process

3. **Giving up too quickly**
   - Stuck? Ask for hints or start with brute force

4. **Ignoring time/space complexity**
   - Always analyze Big O notation

5. **Poor communication**
   - Especially critical in Ethiopian context where English fluency varies

6. **Not asking questions about the company**
   - Shows lack of genuine interest

## Resources for Ethiopian Engineers

**Free Platforms:**
- LeetCode (free tier is sufficient)
- HackerRank (good for beginners)
- Pramp (free mock interviews)

**Books:**
- "Cracking the Coding Interview" by Gayle Laakmann McDowell
- "System Design Interview" by Alex Xu

**Ethiopian Communities:**
- Addis Software weekly meetups
- Telegram dev groups (practice problems together)
- LinkedIn Ethiopian Tech Network

## Day-of-Interview Tips

**Technical Preparation:**
- Review your resume projects (interviewers will ask about them)
- Warm up with 2-3 easy problems
- Prepare 3 questions to ask interviewer

**Practical Considerations (Ethiopian Context):**
- Test your internet connection (for remote interviews)
- Have a backup plan (mobile hotspot, café with WiFi)
- Dress appropriately (business casual is safe)
- Arrive 15 minutes early (Addis traffic!)

**Mental Preparation:**
- Get 8 hours sleep
- Eat a good breakfast
- Remember: interviews are two-way—you're evaluating them too

## After the Interview

**Follow-Up:**
- Send thank-you email within 24 hours
- Mention specific discussion points
- Reiterate your interest

**Learn from Rejections:**
- Ask for feedback (many Ethiopian companies provide it)
- Identify weak areas and practice
- Rejections are learning opportunities

**Keep Improving:**
- Continue solving problems between interviews
- Share experiences with Ethiopian dev community
- Help others prepare (teaching reinforces learning)

## Conclusion

Technical interviews are challenging but conquerable. Ethiopian software engineers who prepare systematically, understand local market nuances, and practice consistently will excel.

**Your Action Plan This Week:**
1. Solve 3 LeetCode Easy problems
2. Watch one system design video
3. Write STAR stories for 3 behavioral questions
4. Join one Ethiopian interview prep community

Ethiopia's tech industry is growing rapidly. Master technical interviews, and you'll unlock opportunities at leading companies—both local and international.

**Remember:** Every successful Ethiopian engineer sitting in senior roles today once struggled through their first technical interview. Your turn is coming. Prepare well, stay confident, and showcase the talent that makes Ethiopia's tech ecosystem thrive.

Good luck, and may your recursion always have a base case! 🚀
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
              Practical guides and insights for Ethiopian software engineers navigating the tech job market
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
                <h1 className="text-3xl font-bold text-foreground mb-4">
                  {selectedArticle.title}
                </h1>
                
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
                      return <li key={index} className="ml-4 mb-2">{paragraph.replace('- ', '')}</li>;
                    }
                    if (paragraph.trim() === '') {
                      return <br key={index} />;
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
