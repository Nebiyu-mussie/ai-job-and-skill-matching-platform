import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import natural from 'natural';
import axios from 'axios';
import { logger } from '../utils/logger';

const tokenizer = new natural.WordTokenizer();
const TfIdf = natural.TfIdf;

interface ParsedResume {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  summary?: string;
  skills: Array<{ name: string; category?: string; level?: string }>;
  experience: Array<{
    title: string;
    company: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    isCurrent?: boolean;
    description?: string;
    duration?: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    fieldOfStudy?: string;
    startDate?: string;
    endDate?: string;
    grade?: string;
  }>;
  certifications: Array<{ name: string; issuer?: string; date?: string }>;
  languages: Array<{ name: string; proficiency?: string }>;
  projects: Array<{
    name: string;
    description?: string;
    technologies?: string[];
    url?: string;
  }>;
  totalExperienceYears?: number;
  extractedText?: string;
  confidence?: number;
}

// Comprehensive skill keywords database
const SKILL_KEYWORDS = {
  // Programming Languages
  programmingLanguages: [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'php', 
    'swift', 'kotlin', 'go', 'rust', 'scala', 'r', 'matlab', 'perl', 
    'objective-c', 'dart', 'elixir', 'haskell', 'lua', 'groovy', 'shell',
    'bash', 'powershell', 'sql', 'plsql', 'tsql', 'nosql'
  ],
  
  // Frontend Technologies
  frontend: [
    'react', 'angular', 'vue', 'vuejs', 'svelte', 'nextjs', 'next.js', 'nuxt',
    'html', 'html5', 'css', 'css3', 'sass', 'scss', 'less', 'tailwind', 
    'bootstrap', 'material-ui', 'mui', 'chakra', 'jquery', 'webpack', 'vite',
    'redux', 'mobx', 'recoil', 'zustand', 'styled-components', 'emotion'
  ],
  
  // Backend Technologies
  backend: [
    'nodejs', 'node.js', 'express', 'nestjs', 'django', 'flask', 'fastapi',
    'spring', 'spring boot', 'laravel', 'rails', 'ruby on rails', 'asp.net',
    '.net', 'graphql', 'rest', 'restful', 'api', 'microservices', 'grpc',
    'serverless', 'lambda', 'azure functions'
  ],
  
  // Databases
  databases: [
    'mongodb', 'postgresql', 'postgres', 'mysql', 'sql server', 'oracle',
    'redis', 'elasticsearch', 'cassandra', 'dynamodb', 'firebase', 'firestore',
    'couchdb', 'neo4j', 'mariadb', 'sqlite', 'supabase'
  ],
  
  // Cloud & DevOps
  cloud: [
    'aws', 'azure', 'gcp', 'google cloud', 'docker', 'kubernetes', 'k8s',
    'jenkins', 'gitlab ci', 'github actions', 'circleci', 'travis ci',
    'terraform', 'ansible', 'chef', 'puppet', 'nginx', 'apache', 'linux',
    'ci/cd', 'devops', 'cloudformation', 'helm', 'prometheus', 'grafana'
  ],
  
  // Mobile Development
  mobile: [
    'react native', 'flutter', 'ios', 'android', 'swift', 'swiftui', 
    'kotlin', 'xamarin', 'ionic', 'cordova', 'capacitor'
  ],
  
  // Data Science & AI
  dataScience: [
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras',
    'scikit-learn', 'pandas', 'numpy', 'jupyter', 'nlp', 'computer vision',
    'opencv', 'data analysis', 'statistics', 'tableau', 'power bi',
    'data visualization', 'spark', 'hadoop', 'airflow', 'mlops'
  ],
  
  // Testing & Quality
  testing: [
    'jest', 'mocha', 'chai', 'pytest', 'junit', 'selenium', 'cypress',
    'playwright', 'testing library', 'jasmine', 'karma', 'unit testing',
    'integration testing', 'e2e testing', 'tdd', 'bdd'
  ],
  
  // Other Tools & Concepts
  tools: [
    'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'slack',
    'agile', 'scrum', 'kanban', 'figma', 'sketch', 'adobe xd', 'photoshop',
    'illustrator', 'postman', 'insomnia', 'swagger', 'oauth', 'jwt',
    'websocket', 'mqtt', 'rabbitmq', 'kafka', 'blockchain', 'web3',
    'solidity', 'ethereum', 'smart contracts'
  ]
};

// Soft skills keywords
const SOFT_SKILLS = [
  'leadership', 'communication', 'teamwork', 'problem solving', 'analytical',
  'critical thinking', 'creativity', 'adaptability', 'time management',
  'collaboration', 'presentation', 'negotiation', 'mentoring', 'coaching',
  'project management', 'strategic planning', 'decision making', 'interpersonal',
  'organizational', 'attention to detail', 'multitasking', 'customer service'
];

// Education keywords
const EDUCATION_KEYWORDS = [
  'bachelor', 'master', 'phd', 'doctorate', 'diploma', 'degree',
  'b.tech', 'b.e', 'm.tech', 'm.e', 'mba', 'bba', 'b.sc', 'm.sc',
  'computer science', 'engineering', 'information technology', 'software',
  'electronics', 'mechanical', 'electrical', 'civil', 'business',
  'administration', 'management', 'economics', 'finance', 'marketing'
];

// Certification keywords
const CERTIFICATION_KEYWORDS = [
  'aws certified', 'azure certified', 'google cloud certified', 'certified',
  'certification', 'pmp', 'scrum master', 'csm', 'safe', 'comptia',
  'cisco', 'ccna', 'ccnp', 'ceh', 'cissp', 'oracle certified', 'microsoft certified'
];

class ResumeParserService {
  /**
   * Main parsing method - extracts text and parses content
   */
  async parseResume(fileUrl: string, fileType: string): Promise<ParsedResume> {
    try {
      logger.info(`Starting resume parsing: ${fileUrl}, type: ${fileType}`);
      
      // Extract text from file
      const extractedText = await this.extractText(fileUrl, fileType);
      
      logger.info(`Text extracted. Length: ${extractedText?.length || 0} characters`);
      
      if (!extractedText || extractedText.trim().length < 50) {
        logger.warn('Insufficient text extracted from resume');
        return this.emptyResult();
      }

      // Parse the extracted text
      const parsed = this.parseExtractedText(extractedText);
      
      logger.info(`Resume parsed: ${parsed.skills.length} skills, ${parsed.experience.length} experiences found`);
      
      if (parsed.skills.length > 0) {
        logger.info(`First 10 skills: ${parsed.skills.slice(0, 10).map(s => s.name).join(', ')}`);
      } else {
        logger.warn(`No skills extracted! Text preview: ${extractedText.substring(0, 200)}`);
      }
      
      return parsed;
    } catch (error) {
      logger.error('Resume parsing error:', error);
      return this.emptyResult();
    }
  }

  /**
   * Extract text from PDF or Word document
   */
  private async extractText(fileUrl: string, fileType: string): Promise<string> {
    try {
      // Download file
      const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
      const buffer = Buffer.from(response.data);

      if (fileType === 'pdf') {
        const data = await pdf(buffer);
        return data.text;
      } else if (fileType === 'doc' || fileType === 'docx') {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
      }

      throw new Error('Unsupported file type');
    } catch (error) {
      logger.error('Text extraction error:', error);
      throw error;
    }
  }

  /**
   * Parse extracted text to identify sections and extract information
   */
  private parseExtractedText(text: string): ParsedResume {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    // Extract contact information
    const email = this.extractEmail(text);
    const phone = this.extractPhone(text);
    const name = this.extractName(lines);
    
    // Extract skills
    const skills = this.extractSkills(text);
    
    // Extract experience
    const experience = this.extractExperience(text, lines);
    
    // Extract education
    const education = this.extractEducation(text, lines);
    
    // Extract certifications
    const certifications = this.extractCertifications(text);
    
    // Extract languages
    const languages = this.extractLanguages(text);
    
    // Calculate total experience years
    const totalExperienceYears = this.calculateTotalExperience(experience);
    
    // Calculate confidence score
    const confidence = this.calculateConfidence(skills, experience, education);

    return {
      name,
      email,
      phone,
      skills,
      experience,
      education,
      certifications,
      languages,
      projects: [],
      totalExperienceYears,
      extractedText: text.substring(0, 5000), // Store first 5000 chars
      confidence,
    };
  }

  /**
   * Extract email using regex
   */
  private extractEmail(text: string): string | undefined {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const matches = text.match(emailRegex);
    return matches ? matches[0] : undefined;
  }

  /**
   * Extract phone number using regex
   */
  private extractPhone(text: string): string | undefined {
    const phoneRegex = /(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
    const matches = text.match(phoneRegex);
    return matches ? matches[0] : undefined;
  }

  /**
   * Extract name (usually first non-empty line)
   */
  private extractName(lines: string[]): string | undefined {
    // Usually the name is in the first 3 lines and is relatively short
    for (let i = 0; i < Math.min(3, lines.length); i++) {
      const line = lines[i];
      // Name is usually 2-4 words, less than 50 characters, and doesn't contain common resume keywords
      if (line.length < 50 && line.split(' ').length <= 4) {
        const lowerLine = line.toLowerCase();
        if (!lowerLine.includes('resume') && 
            !lowerLine.includes('cv') && 
            !lowerLine.includes('@') &&
            !lowerLine.match(/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/)) {
          return line;
        }
      }
    }
    return undefined;
  }

  /**
   * Extract skills using keyword matching and NLP
   */
  private extractSkills(text: string): Array<{ name: string; category?: string; level?: string }> {
    const textLower = text.toLowerCase();
    const foundSkills = new Set<string>();
    const skillsWithCategory: Array<{ name: string; category?: string; level?: string }> = [];

    logger.info(`Extracting skills from text of length ${text.length}`);

    // Check each category
    Object.entries(SKILL_KEYWORDS).forEach(([category, keywords]) => {
      keywords.forEach(keyword => {
        // Use word boundaries to avoid partial matches
        const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
        if (regex.test(textLower)) {
          const properName = this.capitalizeSkill(keyword);
          if (!foundSkills.has(properName.toLowerCase())) {
            foundSkills.add(properName.toLowerCase());
            skillsWithCategory.push({
              name: properName,
              category: this.getCategoryName(category),
              level: this.inferSkillLevel(text, keyword)
            });
          }
        }
      });
    });

    logger.info(`Found ${skillsWithCategory.length} technical skills`);

    // Also check for soft skills
    SOFT_SKILLS.forEach(skill => {
      const regex = new RegExp(`\\b${skill}\\b`, 'gi');
      if (regex.test(textLower)) {
        const properName = this.capitalizeSkill(skill);
        if (!foundSkills.has(properName.toLowerCase())) {
          foundSkills.add(properName.toLowerCase());
          skillsWithCategory.push({
            name: properName,
            category: 'Soft Skills',
            level: 'intermediate'
          });
        }
      }
    });

    logger.info(`Total skills found (including soft skills): ${skillsWithCategory.length}`);

    return skillsWithCategory;
  }

  /**
   * Capitalize skill name properly
   */
  private capitalizeSkill(skill: string): string {
    // Special cases
    const specialCases: { [key: string]: string } = {
      'javascript': 'JavaScript',
      'typescript': 'TypeScript',
      'nodejs': 'Node.js',
      'nextjs': 'Next.js',
      'vuejs': 'Vue.js',
      'reactjs': 'React.js',
      'mongodb': 'MongoDB',
      'postgresql': 'PostgreSQL',
      'mysql': 'MySQL',
      'graphql': 'GraphQL',
      'restful': 'RESTful',
      'html': 'HTML',
      'css': 'CSS',
      'api': 'API',
      'ci/cd': 'CI/CD',
      'devops': 'DevOps',
      'mlops': 'MLOps',
      'ios': 'iOS',
      'aws': 'AWS',
      'gcp': 'GCP',
      'jwt': 'JWT',
      'oauth': 'OAuth',
      'sql': 'SQL',
      'nosql': 'NoSQL',
      'nlp': 'NLP',
      'opencv': 'OpenCV',
      'tensorflow': 'TensorFlow',
      'pytorch': 'PyTorch',
      'github': 'GitHub',
      'gitlab': 'GitLab',
      'bitbucket': 'Bitbucket',
      'jira': 'Jira',
    };

    const lowerSkill = skill.toLowerCase();
    if (specialCases[lowerSkill]) {
      return specialCases[lowerSkill];
    }

    // Default: capitalize first letter of each word
    return skill.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }

  /**
   * Get friendly category name
   */
  private getCategoryName(category: string): string {
    const categoryNames: { [key: string]: string } = {
      'programmingLanguages': 'Programming Languages',
      'frontend': 'Frontend',
      'backend': 'Backend',
      'databases': 'Databases',
      'cloud': 'Cloud & DevOps',
      'mobile': 'Mobile Development',
      'dataScience': 'Data Science & AI',
      'testing': 'Testing & QA',
      'tools': 'Tools & Technologies'
    };
    return categoryNames[category] || 'Other';
  }

  /**
   * Infer skill level based on context
   */
  private inferSkillLevel(text: string, skill: string): string {
    const textLower = text.toLowerCase();
    const skillLower = skill.toLowerCase();
    
    // Look for skill level indicators near the skill mention
    const expertIndicators = ['expert', 'advanced', 'proficient', 'senior', 'lead', 'architect'];
    const beginnerIndicators = ['basic', 'beginner', 'learning', 'junior', 'familiar'];
    
    // Find skill mentions with surrounding context
    const skillIndex = textLower.indexOf(skillLower);
    if (skillIndex !== -1) {
      const contextStart = Math.max(0, skillIndex - 100);
      const contextEnd = Math.min(textLower.length, skillIndex + 100);
      const context = textLower.substring(contextStart, contextEnd);
      
      if (expertIndicators.some(ind => context.includes(ind))) {
        return 'expert';
      }
      if (beginnerIndicators.some(ind => context.includes(ind))) {
        return 'beginner';
      }
    }
    
    return 'intermediate';
  }

  /**
   * Extract work experience with section isolation and entity grouping
   */
  private extractExperience(text: string, lines: string[]): any[] {
    const experiences: any[] = [];
    
    // Find experience section with flexible, case-insensitive matching
    const expMatch = text.match(
      /(?:^|\n)\s*(?:PROFESSIONAL\s+|WORK\s+)?EXPERIENCE\b[^\n]*\n(.*?)(?=\n\s*(?:EDUCATION|SKILLS|PROJECTS|CERTIFICATIONS|$))/is
    );
    
    if (!expMatch) {
      // Try alternative section names
      const altMatch = text.match(
        /(?:^|\n)\s*(?:EMPLOYMENT|WORK\s+HISTORY|PROFESSIONAL\s+BACKGROUND)\b[^\n]*\n(.*?)(?=\n\s*(?:EDUCATION|SKILLS|PROJECTS|$))/is
      );
      if (!altMatch) {
        logger.info('No experience section found in resume');
        return experiences;
      }
      const sectionText = altMatch[1];
      logger.info(`Found experience section (alt). Preview: ${sectionText.substring(0, 300)}...`);
      return this.parseExperienceSection(sectionText);
    }
    
    const sectionText = expMatch[1];
    logger.info(`Found experience section. Preview: ${sectionText.substring(0, 300)}...`);
    return this.parseExperienceSection(sectionText);
  }

  /**
   * Parse experience section with entity grouping
   */
  private parseExperienceSection(sectionText: string): any[] {
    const experiences: any[] = [];
    const lines = sectionText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    // Common action verbs that start description sentences
    const actionVerbs = [
      'architected', 'architect', 'developed', 'develop', 'designed', 'design',
      'implemented', 'implement', 'maintained', 'maintain', 'leveraged', 'leverage',
      'gained', 'gain', 'assisted', 'assist', 'built', 'build', 'created', 'create',
      'managed', 'manage', 'led', 'lead', 'coordinated', 'coordinate',
      'established', 'establish', 'optimized', 'optimize', 'integrated', 'integrate',
      'deployed', 'deploy', 'configured', 'configure', 'tested', 'test',
      'collaborated', 'collaborate', 'worked', 'work', 'contributed', 'contribute',
      'achieved', 'achieve', 'improved', 'improve', 'reduced', 'reduce',
      'increased', 'increase', 'delivered', 'deliver', 'launched', 'launch',
    ];
    
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      
      logger.info(`[Experience Parse] Line ${i}: "${line.substring(0, 80)}${line.length > 80 ? '...' : ''}"`);
      
      // Skip patterns that are NOT job entries
      const skipPatterns = [
        /^relevant\s+coursework/i,
        /^capstone\s+project/i,
        /^course\s+project/i,
        /^key\s+responsibilities/i,
        /^achievements/i,
        /^accomplishments/i,
        /^[-•·∙○●▪▫■□★☆→⇒►▸]\s/,  // Bullet points
      ];
      
      if (skipPatterns.some(pattern => pattern.test(line))) {
        logger.info(`[Experience Parse] Line ${i}: SKIP - matches skip pattern`);
        i++;
        continue;
      }
      
      // Skip lines that look like descriptions, not titles
      const isDescription = (
        line.length > 60 ||  // Too long to be a title
        line.endsWith('.') ||  // Ends with period (sentence)
        line.endsWith(',') ||  // Ends with comma (list item)
        actionVerbs.some(verb => line.toLowerCase().startsWith(verb))  // Starts with action verb
      );
      
      if (isDescription) {
        logger.info(`[Experience Parse] Line ${i}: SKIP - looks like description (length=${line.length}, ends=${line.slice(-1)})`);
        i++;
        continue;
      }
      
      // Process as potential job title + date line (may have en-dash in date, not separator)
      let titleCandidate = line;
      
      // Check if date range is glued to the end of the title BEFORE stripping it
      // Handle both regular dash (-) and en-dash (–)
      const dateOnSameLineMatch = titleCandidate.match(
        /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}\s*[-–—to]+\s*(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}|present|current)/i
      );
      
      let company: string | undefined;
      let location: string | undefined;
      let startDate: string | undefined;
      let endDate: string | undefined;
      let isCurrent = false;
      let hasCompanyOrDate = false;
      
      // If date range found on same line, extract it and set flag
      if (dateOnSameLineMatch) {
        logger.info(`[Experience Parse] Line ${i}: Found date on same line: "${dateOnSameLineMatch[0]}"`);
        hasCompanyOrDate = true;
        const yearMatch = dateOnSameLineMatch[0].match(/\d{4}/g);
        startDate = dateOnSameLineMatch[1] + (yearMatch && yearMatch[0] ? ' ' + yearMatch[0] : '');
        const endPart = dateOnSameLineMatch[0].split(/[-–—]|to/i)[1]?.trim();
        
        if (endPart && /present|current/i.test(endPart)) {
          endDate = 'Present';
          isCurrent = true;
        } else {
          const endMatch = endPart?.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}/i);
          if (endMatch) {
            endDate = endMatch[0];
          }
        }
      }
      
      // Remove trailing dates glued to title (handle both regular dash and en-dash)
      // Remove "Jan 2024" or "Jan2024" or "January 2024"
      titleCandidate = titleCandidate.replace(
        /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}.*$/i,
        ''
      ).trim();
      
      if (titleCandidate.length < 5) {
        logger.info(`[Experience Parse] Line ${i}: SKIP - titleCandidate too short after cleanup: "${titleCandidate}"`);
        i++;
        continue;
      }
      
      // Check next line for company/location (Company | Location or Company – Location)
      if (i + 1 < lines.length) {
        const nextLine = lines[i + 1];
        
        if (nextLine.includes('|')) {
          const parts = nextLine.split('|');
          company = parts[0].trim();
          location = parts.length > 1 ? parts[1].trim() : undefined;
          hasCompanyOrDate = true;
          logger.info(`[Experience Parse] Line ${i + 1}: Found company/location via pipe: "${company}" | "${location}"`);
          i++; // Consume company line
        } else if (/[–—]/.test(nextLine) && !/(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(nextLine)) {
          // Has en-dash/em-dash but NOT a date (avoid splitting date ranges)
          const parts = nextLine.split(/[–—]/);
          company = parts[0].trim();
          location = parts.length > 1 ? parts[1].trim() : undefined;
          hasCompanyOrDate = true;
          logger.info(`[Experience Parse] Line ${i + 1}: Found company/location via dash: "${company}" – "${location}"`);
          i++; // Consume company line
        } else if (!/(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|20\d{2})/i.test(nextLine)) {
          // Next line doesn't look like a date, might be company (if short and not a description)
          if (nextLine.length <= 60 && !nextLine.endsWith('.')) {
            company = nextLine.trim();
            hasCompanyOrDate = true;
            logger.info(`[Experience Parse] Line ${i + 1}: Found company (plain): "${company}"`);
            i++; // Consume company line
          }
        }
      }
      
      // Check next line for dates (if not already extracted from title line)
      if (!startDate && i + 1 < lines.length) {
        const dateLine = lines[i + 1];
        const dateMatch = dateLine.match(
          /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}\s*[-–—to]+\s*(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}|present|current)/i
        );
        
        if (dateMatch) {
          hasCompanyOrDate = true;
          const yearMatch = dateMatch[0].match(/\d{4}/g);
          startDate = dateMatch[1] + (yearMatch && yearMatch[0] ? ' ' + yearMatch[0] : '');
          const endPart = dateMatch[0].split(/[-–—]|to/i)[1]?.trim();
          
          if (endPart && /present|current/i.test(endPart)) {
            endDate = 'Present';
            isCurrent = true;
          } else {
            const endMatch = endPart?.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}/i);
            if (endMatch) {
              endDate = endMatch[0];
            }
          }
          logger.info(`[Experience Parse] Line ${i + 1}: Found date on separate line: "${dateMatch[0]}"`);
          i++; // Consume date line
        }
      }
      
      // Debug logging before the hasCompanyOrDate check
      logger.info(`[Experience Debug] titleCandidate: "${titleCandidate}", company: "${company || 'N/A'}", startDate: "${startDate || 'N/A'}", hasCompanyOrDate: ${hasCompanyOrDate}`);
      
      // Only add if we have a valid title AND either company or date
      if (titleCandidate && titleCandidate.length > 2 && hasCompanyOrDate) {
        experiences.push({
          title: titleCandidate.substring(0, 100),
          company: company?.substring(0, 100) || 'Unknown',
          location: location?.substring(0, 100),
          startDate,
          endDate,
          isCurrent,
          description: '',
        });
        logger.info(`[Experience Debug] ✅ Added entry: "${titleCandidate}" at "${company || 'Unknown'}"`);
      } else {
        logger.warn(`[Experience Debug] ❌ Skipped entry: titleCandidate="${titleCandidate}", hasCompanyOrDate=${hasCompanyOrDate}`);
      }
      
      i++;
    }
    
    logger.info(`Extracted ${experiences.length} experience entries from section`);
    return experiences.slice(0, 10); // Max 10 entries
  }

  /**
   * Extract education with section isolation and entity grouping
   */
  private extractEducation(text: string, lines: string[]): any[] {
    const education: any[] = [];
    
    // Simple case-insensitive search for EDUCATION section
    const eduIdx = text.search(/\bEDUCATION\b/i);
    
    if (eduIdx === -1) {
      logger.info('No education section found in resume');
      return education;
    }
    
    // Find the next major section header after EDUCATION
    const sectionsAfterEdu = text.substring(eduIdx + 9); // Skip past "EDUCATION"
    const nextSectionMatch = sectionsAfterEdu.search(/\b(EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|WORK\s+EXPERIENCE|SKILLS|PROJECTS|CERTIFICATIONS|LANGUAGES|REFERENCES)\b/i);
    
    let sectionText: string;
    if (nextSectionMatch !== -1) {
      sectionText = sectionsAfterEdu.substring(0, nextSectionMatch);
    } else {
      // Education is the last section
      sectionText = sectionsAfterEdu;
    }
    
    logger.info(`Found education section at index ${eduIdx}. Preview (first 300 chars): ${sectionText.substring(0, 300)}...`);
    
    return this.parseEducationSection(sectionText);
  }

  /**
   * Parse education section with entity grouping and flexible block order
   */
  private parseEducationSection(sectionText: string): any[] {
    const education: any[] = [];
    const lines = sectionText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const consumedLines = new Set<number>(); // Track which lines have been consumed
    
    let i = 0;
    while (i < lines.length) {
      // Skip already consumed lines
      if (consumedLines.has(i)) {
        i++;
        continue;
      }
      
      const line = lines[i];
      
      logger.info(`[Education Parse] Line ${i}: "${line.substring(0, 80)}${line.length > 80 ? '...' : ''}"`);
      
      // Skip patterns that are NOT degree entries
      const skipPatterns = [
        /^relevant\s+coursework/i,
        /^capstone\s+project/i,
        /^course\s+project/i,
        /^coursework:/i,
        /^thesis:/i,
        /^dissertation:/i,
        /^gpa:/i,
        /^grade:/i,
        /^activities:/i,
        /^honors:/i,
        /^awards:/i,
        /^achievements:/i,
        /^[-•·∙○●▪▫■□★☆→⇒►▸]\s/,  // Bullet points
      ];
      
      if (skipPatterns.some(pattern => pattern.test(line))) {
        logger.info(`[Education Parse] Line ${i}: SKIP - matches skip pattern`);
        i++;
        continue;
      }
      
      // Skip institution-only lines (no standalone degree keyword)
      const isInstitutionOnly = /university|college|institute|school|academy/i.test(line) &&
        !/\b(B\.?\s?S\.?c?\.?|B\.?\s?A\.?|M\.?\s?S\.?c?\.?|M\.?\s?B\.?\s?A\.?|Ph\.?\s?D\.?|Bachelor(?:'s)?|Master(?:'s)?|Doctorate|Doctoral|Diploma|Certificate|Associate(?:'s)?)\b/i.test(line);
      
      if (isInstitutionOnly) {
        logger.info(`[Education Parse] Line ${i}: SKIP - institution-only line without degree`);
        i++;
        continue;
      }
      
      // Identify degree line with STRICT word boundaries to avoid matching substrings
      // e.g., avoid matching "mba" in "Mekdela Amba University" or "ba" in "Addis Ababa"
      const degreeMatch = line.match(
        /\b(B\.?\s?S\.?c?\.?|B\.?\s?A\.?|M\.?\s?S\.?c?\.?|M\.?\s?B\.?\s?A\.?|Ph\.?\s?D\.?|Bachelor(?:'s)?|Master(?:'s)?|Doctorate|Doctoral|Diploma|Certificate|Associate(?:'s)?)\b(?:\s+(?:of\s+|in\s+|degree\s+in\s+)?([A-Za-z\s,&]+))?/i
      );
      
      if (degreeMatch) {
        logger.info(`[Education Parse] Line ${i}: Found degree match: "${degreeMatch[0]}"`);
        
        const degreeType = degreeMatch[1].trim();
        let field = degreeMatch[2]?.trim() || '';
        
        // Clean field name (remove trailing dates, etc.)
        field = field.replace(/\s*[-–]\s*\d{4}/g, '').trim();
        field = field.replace(/\s*\(\d{4}\s*[-–]\s*\d{4}\)/g, '').trim();
        
        let institution: string | undefined;
        let startDate: string | undefined;
        let endDate: string | undefined;
        let grade: string | undefined;
        const linesConsumed: number[] = [];
        
        // Scan next 1-3 lines for institution, dates, and grade in ANY order
        const lookAheadLimit = Math.min(i + 4, lines.length);
        for (let j = i + 1; j < lookAheadLimit; j++) {
          // Skip already consumed lines
          if (consumedLines.has(j)) {
            continue;
          }
          
          const nextLine = lines[j];
          
          // Check for institution (university/college/institute keywords)
          if (!institution && /university|college|institute|school|academy/i.test(nextLine)) {
            const instMatch = nextLine.match(
              /([A-Za-z\s]+(?:University|College|Institute|School|Academy)[A-Za-z\s]*)/i
            );
            if (instMatch) {
              institution = instMatch[1].trim();
              // Remove location part if present
              institution = institution.split('|')[0].trim();
              linesConsumed.push(j);
              logger.info(`[Education Parse] Line ${j}: Found institution: "${institution}"`);
            }
          }
          
          // Check for dates (supports various formats)
          if (!startDate && !endDate) {
            // Format: "2018 - 2022" or "Expected Graduation: 2027"
            const dateMatch = nextLine.match(
              /(?:expected\s+graduation[:\s]*)?(\d{4})\s*[-–to]*\s*(\d{4}|present|current)?/i
            );
            if (dateMatch && !/university|college|institute|school|academy/i.test(nextLine)) {
              // Make sure this line isn't just a university name with a year in it
              startDate = dateMatch[1];
              const endStr = dateMatch[2]?.trim();
              if (endStr) {
                if (/present|current/i.test(endStr)) {
                  endDate = 'Present';
                } else {
                  endDate = endStr;
                }
              } else if (/expected/i.test(nextLine)) {
                // "Expected Graduation: 2027" with only one year
                endDate = `Expected ${dateMatch[1]}`;
                startDate = undefined; // Reset since this is future graduation
              }
              linesConsumed.push(j);
              logger.info(`[Education Parse] Line ${j}: Found date: "${dateMatch[0]}"`);
            }
          }
          
          // Check for grade/GPA
          if (!grade) {
            const gradeMatch = nextLine.match(/(?:gpa|grade|cgpa)[:\s]*([\d.]+)/i);
            if (gradeMatch) {
              grade = gradeMatch[1];
              linesConsumed.push(j);
              logger.info(`[Education Parse] Line ${j}: Found grade: "${grade}"`);
            }
          }
          
          // If we found what looks like the start of next degree entry, stop looking
          if (j > i + 1 && /\b(B\.?S\.?|M\.?S\.?|Ph\.?D\.?|Bachelor|Master|Diploma)\b/i.test(nextLine)) {
            logger.info(`[Education Parse] Line ${j}: Detected next degree entry, stopping scan-ahead`);
            break;
          }
        }
        
        // If field is still empty, try to extract from institution line
        if (!field && institution) {
          const fieldMatch = institution.match(/of\s+([A-Za-z\s]+)/i);
          if (fieldMatch) {
            field = fieldMatch[1].trim();
          }
        }
        
        // Build full degree name
        const fullDegree = field ? `${degreeType} ${field}`.trim() : degreeType;
        
        // Only add valid degree entries
        if (fullDegree && fullDegree.length > 3) {
          education.push({
            degree: fullDegree.substring(0, 100),
            institution: institution?.substring(0, 100) || 'Not Specified',
            fieldOfStudy: field.substring(0, 100) || 'Not Specified',
            startDate,
            endDate,
            grade,
          });
          
          // Mark current line and all consumed lines as processed
          consumedLines.add(i);
          linesConsumed.forEach(lineIdx => consumedLines.add(lineIdx));
          
          logger.info(`[Education Parse] ✅ Added entry: "${fullDegree}" from "${institution || 'Not Specified'}" (consumed lines: ${i}, ${linesConsumed.join(', ')})`);
        } else {
          logger.warn(`[Education Parse] ❌ Skipped entry: degree too short or invalid`);
        }
      } else {
        logger.info(`[Education Parse] Line ${i}: No degree match found`);
      }
      
      i++;
    }
    
    logger.info(`Extracted ${education.length} education entries from section`);
    return education.slice(0, 5); // Max 5 entries
  }

  /**
   * Extract certifications
   */
  private extractCertifications(text: string): any[] {
    const certifications: any[] = [];
    const textLower = text.toLowerCase();
    
    CERTIFICATION_KEYWORDS.forEach(keyword => {
      if (textLower.includes(keyword)) {
        certifications.push({
          name: this.capitalizeSkill(keyword),
          issuer: '',
          date: ''
        });
      }
    });
    
    return certifications.slice(0, 10);
  }

  /**
   * Extract languages
   */
  private extractLanguages(text: string): any[] {
    const languages: any[] = [];
    const commonLanguages = [
      'english', 'spanish', 'french', 'german', 'chinese', 'japanese',
      'korean', 'arabic', 'russian', 'portuguese', 'italian', 'hindi',
      'amharic', 'swahili'
    ];
    
    const textLower = text.toLowerCase();
    
    commonLanguages.forEach(lang => {
      if (textLower.includes(lang)) {
        languages.push({
          name: lang.charAt(0).toUpperCase() + lang.slice(1),
          proficiency: 'conversational'
        });
      }
    });
    
    return languages;
  }

  /**
   * Calculate total years of experience
   */
  private calculateTotalExperience(experiences: any[]): number {
    let totalMonths = 0;
    
    experiences.forEach(exp => {
      if (exp.startDate) {
        const start = new Date(exp.startDate);
        const end = exp.endDate ? new Date(exp.endDate) : new Date();
        const months = (end.getFullYear() - start.getFullYear()) * 12 + 
                      (end.getMonth() - start.getMonth());
        if (months > 0 && months < 600) { // Sanity check
          totalMonths += months;
        }
      }
    });
    
    return Math.round(totalMonths / 12 * 10) / 10; // Round to 1 decimal
  }

  /**
   * Calculate confidence score based on extracted data
   */
  private calculateConfidence(skills: any[], experience: any[], education: any[]): number {
    let score = 0;
    
    // Skills contribute up to 40%
    if (skills.length >= 10) score += 40;
    else if (skills.length >= 5) score += 30;
    else if (skills.length >= 3) score += 20;
    else if (skills.length >= 1) score += 10;
    
    // Experience contributes up to 30%
    if (experience.length >= 3) score += 30;
    else if (experience.length >= 2) score += 20;
    else if (experience.length >= 1) score += 10;
    
    // Education contributes up to 30%
    if (education.length >= 2) score += 30;
    else if (education.length >= 1) score += 20;
    
    return Math.min(100, score);
  }

  /**
   * Return empty result structure
   */
  private emptyResult(): ParsedResume {
    return {
      skills: [],
      experience: [],
      education: [],
      certifications: [],
      languages: [],
      projects: [],
      confidence: 0,
    };
  }
}

export const resumeParserService = new ResumeParserService();
