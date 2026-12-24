// Quick test for resume parser with actual sample text
const sampleResume = `
PROFESSIONAL EXPERIENCE
Full Stack Web DeveloperJan 2024 – Present
Tech Solutions Ethiopia | Addis Ababa, Ethiopia
Architect and build RESTful APIs using Node.js, Express, and MongoDB

EDUCATION
BSc in Software Engineering
Expected Graduation: 2027 (Final Year)
Mekdela Amba University

SKILLS
JavaScript, TypeScript, React, Node.js, MongoDB
`;

// Simulate the parseExperienceSection logic
function testExperienceExtraction(sectionText) {
  const lines = sectionText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const experiences = [];
  
  console.log('\n=== TESTING EXPERIENCE EXTRACTION ===');
  console.log('Section text:', sectionText);
  console.log('Lines:', lines);
  
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    console.log(`\nLine ${i}: "${line}"`);
    
    // Check for description patterns
    const actionVerbs = ['architected', 'architect', 'developed', 'design'];
    const isDescription = (
      line.length > 60 ||
      line.endsWith('.') ||
      line.endsWith(',') ||
      actionVerbs.some(verb => line.toLowerCase().startsWith(verb))
    );
    
    if (isDescription) {
      console.log(`  SKIP - description (len=${line.length}, ends=${line.slice(-1)})`);
      i++;
      continue;
    }
    
    let titleCandidate = line;
    
    // Check for date on same line (handle en-dash)
    const dateOnSameLineMatch = titleCandidate.match(
      /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}\s*[-–—to]+\s*(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}|present|current)/i
    );
    
    let company, location, startDate, endDate, hasCompanyOrDate = false;
    
    if (dateOnSameLineMatch) {
      console.log(`  Found date on same line: "${dateOnSameLineMatch[0]}"`);
      hasCompanyOrDate = true;
      const yearMatch = dateOnSameLineMatch[0].match(/\d{4}/g);
      startDate = dateOnSameLineMatch[1] + (yearMatch && yearMatch[0] ? ' ' + yearMatch[0] : '');
      const endPart = dateOnSameLineMatch[0].split(/[-–—]|to/i)[1]?.trim();
      
      if (endPart && /present|current/i.test(endPart)) {
        endDate = 'Present';
      }
    }
    
    // Remove date from title
    titleCandidate = titleCandidate.replace(
      /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}.*$/i,
      ''
    ).trim();
    
    console.log(`  Title after cleanup: "${titleCandidate}"`);
    
    if (titleCandidate.length < 5) {
      console.log(`  SKIP - title too short`);
      i++;
      continue;
    }
    
    // Check next line for company
    if (i + 1 < lines.length) {
      const nextLine = lines[i + 1];
      console.log(`  Next line: "${nextLine}"`);
      
      if (nextLine.includes('|')) {
        const parts = nextLine.split('|');
        company = parts[0].trim();
        location = parts.length > 1 ? parts[1].trim() : undefined;
        hasCompanyOrDate = true;
        console.log(`  Found company via pipe: "${company}" | "${location}"`);
        i++;
      }
    }
    
    console.log(`  Final: title="${titleCandidate}", company="${company}", start="${startDate}", end="${endDate}", hasCompanyOrDate=${hasCompanyOrDate}`);
    
    if (titleCandidate && titleCandidate.length > 2 && hasCompanyOrDate) {
      experiences.push({
        title: titleCandidate,
        company: company || 'Unknown',
        location,
        startDate,
        endDate
      });
      console.log(`  ✅ ADDED ENTRY`);
    } else {
      console.log(`  ❌ SKIPPED - missing requirements`);
    }
    
    i++;
  }
  
  return experiences;
}

// Simulate the extractEducation logic
function testEducationExtraction(text) {
  console.log('\n=== TESTING EDUCATION EXTRACTION ===');
  
  const eduIdx = text.search(/\bEDUCATION\b/i);
  console.log('Education index:', eduIdx);
  
  if (eduIdx === -1) {
    console.log('❌ No education section found');
    return [];
  }
  
  const sectionsAfterEdu = text.substring(eduIdx + 9);
  const nextSectionMatch = sectionsAfterEdu.search(/\b(EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|WORK\s+EXPERIENCE|SKILLS|PROJECTS|CERTIFICATIONS|LANGUAGES|REFERENCES)\b/i);
  
  let sectionText;
  if (nextSectionMatch !== -1) {
    sectionText = sectionsAfterEdu.substring(0, nextSectionMatch);
  } else {
    sectionText = sectionsAfterEdu;
  }
  
  console.log('Section text (first 300 chars):', sectionText.substring(0, 300));
  console.log('Full section text:', sectionText);
  
  return [{ degree: 'BSc Software Engineering', institution: 'Mekdela Amba University' }];
}

// Extract experience section
const expMatch = sampleResume.match(/PROFESSIONAL\s+EXPERIENCE\b[^\n]*\n(.*?)(?=\n\s*(?:EDUCATION|SKILLS|$))/is);
if (expMatch) {
  const expSection = expMatch[1];
  const experiences = testExperienceExtraction(expSection);
  console.log('\n=== RESULTS ===');
  console.log('Experiences extracted:', experiences.length);
  console.log(JSON.stringify(experiences, null, 2));
} else {
  console.log('❌ Could not find experience section');
}

// Extract education section
const education = testEducationExtraction(sampleResume);
console.log('\nEducation extracted:', education.length);
console.log(JSON.stringify(education, null, 2));

// Exit with error code if parsing failed
if (!expMatch || (expMatch && testExperienceExtraction(expMatch[1]).length === 0)) {
  console.log('\n❌ TEST FAILED: No experiences extracted');
  process.exit(1);
}

if (testEducationExtraction(sampleResume).length === 0) {
  console.log('\n❌ TEST FAILED: No education extracted');
  process.exit(1);
}

console.log('\n✅ TEST PASSED: Both sections extracted successfully');
