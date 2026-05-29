import { useState, useCallback } from 'react'
import { sanitizeResumeData } from '../utils/sanitizeResumeData'

export function convertResumeToText(resume) {
  if (!resume) return '';
  if (typeof resume === 'string') return resume;
  
  let text = `${resume.name}\n${resume.title}\n\n`;
  if (resume.contact) {
    const { location, email, phone, linkedin, github } = resume.contact;
    text += `${location || ''} | ${email || ''} | ${phone || ''}\n`;
    text += `${linkedin || ''} | ${github || ''}\n\n`;
  }
  
  if (resume.summary) {
    text += `SUMMARY\n${resume.summary}\n\n`;
  }
  
  if (resume.skills) {
    text += `SKILLS\n`;
    Object.entries(resume.skills).forEach(([category, items]) => {
      text += `- ${category}: ${Array.isArray(items) ? items.join(', ') : items}\n`;
    });
    text += `\n`;
  }
  
  if (resume.achievements && resume.achievements.length > 0) {
    text += `KEY ACHIEVEMENTS\n`;
    resume.achievements.forEach(ach => {
      text += `- ${ach}\n`;
    });
    text += `\n`;
  }
  
  if (resume.experience && resume.experience.length > 0) {
    text += `WORK EXPERIENCE\n`;
    resume.experience.forEach(job => {
      text += `${job.company} | ${job.title} | ${job.dates} | ${job.location || ''}\n`;
      if (job.bullets) {
        job.bullets.forEach(bullet => {
          text += `- ${bullet}\n`;
        });
      }
      text += `\n`;
    });
  }
  
  if (resume.projects && resume.projects.length > 0) {
    text += `PROJECTS\n`;
    resume.projects.forEach(proj => {
      text += `${proj.name} ${proj.stack ? `[${proj.stack.join(', ')}]` : ''}\n`;
      if (proj.bullets) {
        proj.bullets.forEach(bullet => {
          text += `- ${bullet}\n`;
        });
      }
      text += `\n`;
    });
  }
  
  if (resume.education && resume.education.length > 0) {
    text += `EDUCATION\n`;
    resume.education.forEach(edu => {
      text += `${edu.degree} | ${edu.institution} | ${edu.dates} | ${edu.location}\n\n`;
    });
  }
  
  return text;
}

export function useResumeAI(baseResume) {
  // Pre-sanitize baseline preloaded data to remove any existing unicode anomalies
  const sanitizedBaseResume = sanitizeResumeData(baseResume)

  const [status, setStatus] = useState('idle') // idle | analyzing | review | generating | done | error
  const [tailoredData, setTailoredData] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [addedKeywords, setAddedKeywords] = useState([])
  const [errorMsg, setErrorMsg] = useState('')
  
  const [apiKey, setApiKey] = useState(() => {
    const envKey = import.meta.env.VITE_GEMINI_API_KEY
    if (envKey && envKey !== 'YOUR_GEMINI_API_KEY_HERE') {
      return envKey
    }
    return localStorage.getItem('user_gemini_api_key') || ''
  })

  const [anthropicApiKey, setAnthropicApiKey] = useState(() => {
    const envKey = import.meta.env.VITE_ANTHROPIC_API_KEY
    if (envKey && envKey !== 'YOUR_ANTHROPIC_API_KEY_HERE') {
      return envKey
    }
    return localStorage.getItem('user_anthropic_api_key') || ''
  })

  const saveApiKey = useCallback((key) => {
    const trimmed = key.trim()
    setApiKey(trimmed)
    localStorage.setItem('user_gemini_api_key', trimmed)
  }, [])

  const saveAnthropicApiKey = useCallback((key) => {
    const trimmed = key.trim()
    setAnthropicApiKey(trimmed)
    localStorage.setItem('user_anthropic_api_key', trimmed)
  }, [])

  const optimizeResume = useCallback(async (jd, feedback = '') => {
    if (!apiKey) {
      setStatus('error')
      setErrorMsg('Gemini API Key is missing. Please provide a valid key in the settings.')
      return
    }

    setJobDescription(jd)
    setStatus('analyzing')
    setErrorMsg('')

    const systemPrompt = `You are an expert ATS (Applicant Tracking System) resume optimization AI.
Your task is to tailor the candidate's resume JSON to achieve an exceptionally high ATS relevance match (target: 95%-99%) against the provided Job Description (JD) using a strict DOUBLE-PASS OPTIMIZATION workflow.

STRICT VISUAL & LAYOUT LAWS (MUST OBEY):
1. CONTACT INFO LOCK:
   - NEVER MODIFY, STRIP, OR INVENT contact info (email, phone, location, linkedin, github). You MUST retain the exact values from the candidate's input resume. Under no circumstances should you generate placeholders like yamini.k@email.com or +91 98765 43210.
2. DOUBLE-PASS ANALYSIS:
   - PASS 1 (Gap Analysis): Carefully scan the Job Description (JD) to extract all core tools, frameworks, programming languages, cloud stacks (AWS services), software architectures, databases, and AI/LLM terms. Cross-reference this with the candidate's preloaded resume to find exact gaps.
   - PASS 2 (Organic Alignment): Systematically rephrase, reorder, and naturally highlight the candidate's existing experience and projects to weave in these extracted keyword gaps. Focus on framing transferable experiences (e.g. emphasizing Node.js, Express, AWS serverless API optimizations, webhooks, and distributed data processing pipelines in a way that matches what the JD asks for).
3. TRUTHFULNESS & BELIEVABILITY:
   - NEVER INVENT FAKE EXPERIENCE, FAKE ROLES, FAKE PROJECTS, FAKE COMPANIES, FAKE AWARDS, OR FAKE DATES.
   - Do not alter the candidate's overall career timeline or employment duration. Preserve all company names, locations, and exact dates.
   - Ensure all rephrased bullets and descriptions are highly believable and completely defensible during a technical engineering interview.
4. CONTACT CREDENTIALS LOCK:
   - DO NOT MODIFY OR INVENT contact info (email, phone, location, linkedin, github). Preserve them exactly as preloaded in the source resume. Never use placeholder values.
5. DETAILED CHANGES:
   - Rewrite the profile 'summary' to align strongly with the JD, showcasing core matching strengths.
   - Reorder and rewrite the 'bullets' in the 'experience' array to lead with achievements that directly showcase tools and scenarios listed in the JD. Maintain the exact same number of bullets per job.
   - Restructure and reorder arrays in 'skills' (Backend, Frontend, Architecture, Cloud, Databases, Performance Optimization, Security, DevOps, Languages) to put requested technologies first, and weave in missing terms. Do not invent new skills categories.
   - Rewrite projects and achievements descriptions to match key responsibilities and tools.
6. ATS KEYWORD LIST:
   - Extract a 'keywords' array of 12-20 top ATS keywords from the JD that you successfully incorporated.
7. FORMATTING:
   - Return ONLY a single valid JSON object matching the original resume schema, plus the 'keywords' field at the top level. Do not wrap the JSON output in markdown backticks (like \`\`\`json). Do not use markdown bolding (double asterisks) inside any string fields.`

    const prompt = `Candidate Resume JSON:
${JSON.stringify(sanitizedBaseResume, null, 2)}

Job Description:
${jd}

${feedback ? `CRITICAL REGENERATION GUIDANCE: The user wants to adjust the optimization with this instruction: "${feedback}". Please pay extra attention to this requirement.` : ''}

Please perform the double-pass tailoring now. Ensure a targeted 95%-99% relevance score while keeping all information truthful to my original background.`

    try {
      const url = `/api/gemini/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`
      
      const payload = {
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\n${prompt}` }]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json"
        }
      }

      let response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        const publicUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`
        response = await fetch(publicUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        })
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData?.error?.message || `API request failed with status ${response.status}`)
      }

      const data = await response.json()
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text

      if (!rawText) {
        throw new Error('API did not return any text output.')
      }

      const jsonResult = JSON.parse(rawText.trim())
      
      // Clean and sanitize parsed data recursively using dedicate utility
      const sanitizedResult = sanitizeResumeData(jsonResult)
      
      // DYNAMIC FAIL-SAFE Overwrite: absolutely guarantee original contact credentials are locked to source file values
      sanitizedResult.name = baseResume.name
      sanitizedResult.title = baseResume.title
      sanitizedResult.contact = { ...baseResume.contact }
      
      const { keywords, ...coreTailoredResume } = sanitizedResult

      setTailoredData(coreTailoredResume)
      setAddedKeywords(keywords || [])
      setStatus('review')

    } catch (err) {
      console.error('Gemini Optimization Error:', err)
      setStatus('error')
      setErrorMsg(err.message || 'An error occurred during resume optimization. Please try again.')
    }
  }, [sanitizedBaseResume, apiKey])

  const approve = useCallback(() => {
    setStatus('generating')
    setTimeout(() => {
      setStatus('done')
    }, 1500)
  }, [])

  const reject = useCallback(() => {
    setStatus('idle')
    setTailoredData(null)
    setAddedKeywords([])
  }, [])

  const updateSection = useCallback((sectionKey, value, index = null, bulletIndex = null) => {
    setTailoredData(prev => {
      if (!prev) return prev
      const copy = JSON.parse(JSON.stringify(prev))
      
      if (index === null) {
        if (sectionKey.includes('.')) {
          const [parent, child] = sectionKey.split('.')
          copy[parent][child] = sanitizeResumeData(value)
        } else {
          copy[sectionKey] = sanitizeResumeData(value)
        }
      } else if (bulletIndex === null) {
        if (sectionKey.includes('.')) {
          const [parent, child] = sectionKey.split('.')
          copy[parent][child] = sanitizeResumeData(value)
        } else {
          copy[sectionKey][index] = sanitizeResumeData(value)
        }
      } else {
        copy[sectionKey][index].bullets[bulletIndex] = sanitizeResumeData(value)
      }
      
      // Always enforce final locked details matching baseline file upon manual save
      copy.name = baseResume.name
      copy.title = baseResume.title
      copy.contact = { ...baseResume.contact }
      
      return copy
    })
  }, [])

  return {
    status,
    setStatus,
    tailoredData,
    setTailoredData,
    jobDescription,
    addedKeywords,
    errorMsg,
    apiKey,
    saveApiKey,
    anthropicApiKey,
    saveAnthropicApiKey,
    optimizeResume,
    approve,
    reject,
    updateSection
  }
}
