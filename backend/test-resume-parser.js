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

// Test case 2: Edge case with "Addis Ababa University" to ensure "ba" doesn't match
const edgeCaseResume = `
EDUCATION
Bachelor of Science in Computer Science
2020 - 2024
Addis Ababa University
GPA: 3.8

Master of Business Administration
Expected Graduation: 2026
Mekdela Amba University
`;

// Simulate the parseEducationSection logic with strict word boundaries
function testEducationExtraction(sectionText, testName = '') {
  const lines = sectionText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const education = [];
  const consumedLines = new Set();
  
  console.log(`\n=== TESTING EDUCATION EXTRACTION${testName ? ` (${testName})` : ''} ===`);
  console.log('Section text:', sectionText.substring(0, 200));
  console.log('Lines:', lines);
  
  let i = 0;
  while (i < lines.length) {
    if (consumedLines.has(i)) {
      i++;
      continue;
    }
    
    const line = lines[i];
    console.log(`\nLine ${i}: "${line}"`);
    
    // Skip institution-only lines
    const isInstitutionOnly = /university|college|institute|school|academy/i.test(line) &&
      !/\b(B\.?\s?S\.?c?\.?|B\.?\s?A\.?|M\.?\s?S\.?c?\.?|M\.?\s?B\.?\s?A\.?|Ph\.?\s?D\.?|Bachelor(?:'s)?|Master(?:'s)?|Doctorate|Doctoral|Diploma|Certificate|Associate(?:'s)?)\b/i.test(line);
    
    if (isInstitutionOnly) {
      console.log(`  SKIP - institution-only line without degree`);
      i++;
      continue;
    }
    
    // STRICT word boundaries - should NOT match "mba" in "Mekdela Amba" or "ba" in "Addis Ababa"
    const degreeMatch = line.match(
      /\b(B\.?\s?S\.?c?\.?|B\.?\s?A\.?|M\.?\s?S\.?c?\.?|M\.?\s?B\.?\s?A\.?|Ph\.?\s?D\.?|Bachelor(?:'s)?|Master(?:'s)?|Doctorate|Doctoral|Diploma|Certificate|Associate(?:'s)?)\b(?:\s+(?:of\s+|in\s+|degree\s+in\s+)?([A-Za-z\s,&]+))?/i
    );
    
    if (degreeMatch) {
      console.log(`  Found degree match: "${degreeMatch[0]}"`);
      
      const degreeType = degreeMatch[1].trim();
      let field = degreeMatch[2]?.trim() || '';
      field = field.replace(/\s*[-–]\s*\d{4}/g, '').trim();
      
      let institution, startDate, endDate, grade;
      const linesConsumed = [];
      
      // Scan next 1-3 lines
      const lookAheadLimit = Math.min(i + 4, lines.length);
      for (let j = i + 1; j < lookAheadLimit; j++) {
        if (consumedLines.has(j)) continue;
        
        const nextLine = lines[j];
        
        // Check for institution
        if (!institution && /university|college|institute|school|academy/i.test(nextLine)) {
          const instMatch = nextLine.match(/([A-Za-z\s]+(?:University|College|Institute|School|Academy)[A-Za-z\s]*)/i);
          if (instMatch) {
            institution = instMatch[1].trim().split('|')[0].trim();
            linesConsumed.push(j);
            console.log(`    Line ${j}: Found institution: "${institution}"`);
          }
        }
        
        // Check for dates
        if (!startDate && !endDate) {
          const dateMatch = nextLine.match(/(?:expected\s+graduation[:\s]*)?(\d{4})\s*[-–to]*\s*(\d{4}|present|current)?/i);
          if (dateMatch && !/university|college|institute|school|academy/i.test(nextLine)) {
            startDate = dateMatch[1];
            const endStr = dateMatch[2]?.trim();
            if (endStr) {
              endDate = /present|current/i.test(endStr) ? 'Present' : endStr;
            } else if (/expected/i.test(nextLine)) {
              endDate = `Expected ${dateMatch[1]}`;
              startDate = undefined;
            }
            linesConsumed.push(j);
            console.log(`    Line ${j}: Found date: "${dateMatch[0]}"`);
          }
        }
        
        // Check for grade
        if (!grade) {
          const gradeMatch = nextLine.match(/(?:gpa|grade|cgpa)[:\s]*([\d.]+)/i);
          if (gradeMatch) {
            grade = gradeMatch[1];
            linesConsumed.push(j);
            console.log(`    Line ${j}: Found grade: "${grade}"`);
          }
        }
        
        // Stop if next degree found
        if (j > i + 1 && /\b(B\.?S\.?|M\.?S\.?|Ph\.?D\.?|Bachelor|Master|Diploma)\b/i.test(nextLine)) {
          console.log(`    Line ${j}: Detected next degree entry, stopping`);
          break;
        }
      }
      
      const fullDegree = field ? `${degreeType} ${field}`.trim() : degreeType;
      
      if (fullDegree && fullDegree.length > 3) {
        education.push({
          degree: fullDegree,
          institution: institution || 'Not Specified',
          fieldOfStudy: field || 'Not Specified',
          startDate,
          endDate,
          grade
        });
        
        consumedLines.add(i);
        linesConsumed.forEach(lineIdx => consumedLines.add(lineIdx));
        
        console.log(`  ✅ ADDED: "${fullDegree}" from "${institution || 'Not Specified'}" (consumed lines: ${i}, ${linesConsumed.join(', ')})`);
      }
    } else {
      console.log(`  No degree match`);
    }
    
    i++;
  }
  
  return education;
}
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

// TEST 1: Extract experience section
const expMatch = sampleResume.match(/PROFESSIONAL\s+EXPERIENCE\b[^\n]*\n(.*?)(?=\n\s*(?:EDUCATION|SKILLS|$))/is);
if (expMatch) {
  const expSection = expMatch[1];
  const experiences = testExperienceExtraction(expSection);
  console.log('\n=== EXPERIENCE RESULTS ===');
  console.log('Experiences extracted:', experiences.length);
  console.log(JSON.stringify(experiences, null, 2));
} else {
  console.log('❌ Could not find experience section');
}

// TEST 2: Extract education from sample resume
const eduIdx = sampleResume.search(/\bEDUCATION\b/i);
if (eduIdx !== -1) {
  const sectionsAfterEdu = sampleResume.substring(eduIdx + 9);
  const nextSectionMatch = sectionsAfterEdu.search(/\b(EXPERIENCE|SKILLS|PROJECTS)\b/i);
  const eduSection = nextSectionMatch !== -1 ? sectionsAfterEdu.substring(0, nextSectionMatch) : sectionsAfterEdu;
  
  const education1 = testEducationExtraction(eduSection, 'Sample Resume');
  console.log('\n=== EDUCATION RESULTS (Sample Resume) ===');
  console.log('Education entries extracted:', education1.length);
  console.log(JSON.stringify(education1, null, 2));
  
  if (education1.length !== 1) {
    console.log(`\n❌ TEST FAILED: Expected 1 education entry, got ${education1.length}`);
    process.exit(1);
  }
  
  // Check for false positives
  const hasFakeMBA = education1.some(e => e.degree.match(/\bMBA\b/i) || e.degree.match(/Master.*Business/i));
  const hasFakeBA = education1.some(e => e.degree.match(/\bBA\b/i) && !e.degree.match(/Bachelor/i));
  
  if (hasFakeMBA) {
    console.log('\n❌ TEST FAILED: False positive MBA degree from "Mekdela Amba University"');
    process.exit(1);
  }
  
  if (hasFakeBA) {
    console.log('\n❌ TEST FAILED: False positive BA degree detected');
    process.exit(1);
  }
} else {
  console.log('❌ Could not find education section');
  process.exit(1);
}

// TEST 3: Edge case - Addis Ababa University and Mekdela Amba University
const eduIdx2 = edgeCaseResume.search(/\bEDUCATION\b/i);
if (eduIdx2 !== -1) {
  const sectionsAfterEdu2 = edgeCaseResume.substring(eduIdx2 + 9);
  const nextSectionMatch2 = sectionsAfterEdu2.search(/\b(EXPERIENCE|SKILLS|PROJECTS)\b/i);
  const eduSection2 = nextSectionMatch2 !== -1 ? sectionsAfterEdu2.substring(0, nextSectionMatch2) : sectionsAfterEdu2;
  
  const education2 = testEducationExtraction(eduSection2, 'Edge Case Resume');
  console.log('\n=== EDUCATION RESULTS (Edge Case Resume) ===');
  console.log('Education entries extracted:', education2.length);
  console.log(JSON.stringify(education2, null, 2));
  
  if (education2.length !== 2) {
    console.log(`\n❌ TEST FAILED: Expected 2 education entries, got ${education2.length}`);
    process.exit(1);
  }
  
  // Verify correct degrees
  const hasBSc = education2.some(e => e.degree.match(/Bachelor.*Science.*Computer/i));
  const hasMBA = education2.some(e => e.degree.match(/Master.*Business/i));
  
  if (!hasBSc) {
    console.log('\n❌ TEST FAILED: Missing "Bachelor of Science in Computer Science"');
    process.exit(1);
  }
  
  if (!hasMBA) {
    console.log('\n❌ TEST FAILED: Missing "Master of Business Administration"');
    process.exit(1);
  }
  
  // Check institutions
  const hasAddisAbaba = education2.some(e => e.institution.match(/Addis Ababa University/i));
  const hasMekdela = education2.some(e => e.institution.match(/Mekdela Amba University/i));
  
  if (!hasAddisAbaba) {
    console.log('\n❌ TEST FAILED: Missing "Addis Ababa University"');
    process.exit(1);
  }
  
  if (!hasMekdela) {
    console.log('\n❌ TEST FAILED: Missing "Mekdela Amba University"');
    process.exit(1);
  }
  
  console.log('\n✅ EDGE CASE TEST PASSED: Correctly extracted 2 degrees without false positives from "Amba" or "Ababa"');
} else {
  console.log('❌ Could not find education section in edge case resume');
  process.exit(1);
}

// Exit with error code if parsing failed
if (!expMatch || (expMatch && testExperienceExtraction(expMatch[1]).length === 0)) {
  console.log('\n❌ TEST FAILED: No experiences extracted');
  process.exit(1);
}

console.log('\n✅ ALL TESTS PASSED: Experience and education sections extracted correctly with no false positives');

