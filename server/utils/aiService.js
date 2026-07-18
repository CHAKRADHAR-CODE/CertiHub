const axios = require('axios');

// Process API key once at the module level
const GROQ_API_KEY = (process.env.GROQ_API_KEY || '').trim();

const analyzeTextWithAI = async (extractedText) => {
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are a high-precision certificate data extractor. 
Return ONLY a valid JSON object.

CRITICAL TITLE RULES:
- certificateTitle: Extract ONLY the specific name of the course or skill.
- NEVER include generic prefixes like "Certification in", "Certificate of Completion", "Successfully Completed", etc.
- Example: If text is "Certification in C Essentials", return "C Essentials".

Schema:
{
  "candidateName": "...",
  "certificateTitle": "...",
  "organization": "...",
  "category": "...",
  "skills": ["...", "..."],
  "date": "...",
  "certificateId": "...",
  "aiSummary": "A formal summary: 'This credential verifies the professional mastery of [Topic]. It confirms proficiency in [Skills]. Having achieved this, the recipient is strategically positioned to pursue [Next Goal] to further validate their expertise.'",
  "resumeBullets": ["...", "..."]
}`
          },
          {
            role: 'user',
            content: extractedText
          }
        ],
        response_format: { type: "json_object" }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`
        }
      }
    );

    const responseText = response.data.choices[0].message.content;
    console.log("--- AI RAW RESPONSE ---");
    console.log(responseText);
    console.log("-----------------------");

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON object found in the model's response");
    }
    
    let finalJsonString = jsonMatch[0];
    
    try {
       return JSON.parse(finalJsonString);
    } catch (e) {
       const lastStart = responseText.lastIndexOf('{');
       const lastEnd = responseText.lastIndexOf('}');
       if (lastStart !== -1 && lastEnd !== -1 && lastEnd > lastStart) {
          finalJsonString = responseText.substring(lastStart, lastEnd + 1);
          return JSON.parse(finalJsonString);
       }
       throw e;
    }
  } catch (error) {
    if (error.response) {
      console.error("Groq API Error Status:", error.response.status);
      console.error("Groq API Error Data:", error.response.data);
    } else {
      console.error("Groq API error:", error.message);
    }
    throw new Error("Failed to analyze text with AI");
  }
};

const getCareerAdviceFromAI = async (certificatesSummary) => {
  const model = "llama-3.3-70b-versatile";
  const systemPrompt = `You are a Career Path Advisor. Analyze the user's collection of professional certificates and provide strategic career advice.
  
  Input is a list of certificates with titles, issuers, and skills.
  
  You must return a JSON object with this exact structure:
  {
    "suggestedRole": "Professional Title (e.g., Senior DevOps Engineer)",
    "matchScore": 85,
    "summary": "A 2-sentence overview of their professional standing.",
    "domainAnalysis": [
      { 
        "domain": "Web Development", 
        "score": 90,
        "neededCourses": ["Advanced React Patterns", "System Design for Web Scale"]
      },
      { 
        "domain": "Data Science", 
        "score": 40,
        "neededCourses": ["Machine Learning Specialization", "Big Data with Spark"]
      },
      { 
        "domain": "Cloud Computing", 
        "score": 75,
        "neededCourses": ["AWS Solutions Architect", "Terraform Associate"]
      },
      { 
        "domain": "Cybersecurity", 
        "score": 10,
        "neededCourses": ["CompTIA Security+", "Ethical Hacking Fundamentals"]
      },
      { 
        "domain": "Artificial Intelligence", 
        "score": 25,
        "neededCourses": ["Deep Learning Specialization", "AI Strategy for Managers"]
      }
    ],
    "currentStrengths": ["Skill 1", "Skill 2"],
    "criticalGaps": ["Missing Skill A", "Missing Skill B"],
    "roadmap": [
      {
        "step": "Title of next certification/milestone",
        "reason": "Why this is important for the suggested role.",
        "difficulty": "Easy/Medium/Hard"
      }
    ]
  }
  
  Rules:
  1. Be realistic. 
  2. The roadmap should suggest 3 logical next steps.
  3. Be encouraging but professional.`;

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Here are my certificates: ${certificatesSummary}` }
        ],
        response_format: { type: "json_object" },
        temperature: 0.2
      },
      {
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    return JSON.parse(response.data.choices[0].message.content);
  } catch (error) {
    console.error("Career AI Error:", error.response?.data || error.message);
    throw new Error("Career analysis failed");
  }
};

const generateLinkedInPostFromAI = async (cert) => {
  const model = "llama-3.3-70b-versatile";
  const systemPrompt = `You are a social media expert. Create a professional, engaging LinkedIn post celebrating the completion of a certification.
  Include relevant hashtags and emojis. Return ONLY the text of the post.`;

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate a LinkedIn post for this certificate: ${cert.title} issued by ${cert.issuer}. Skills gained: ${cert.skills.join(', ')}.` }
        ],
        temperature: 0.7
      },
      {
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error("LinkedIn AI Error:", error.response?.data || error.message);
    throw new Error("Post generation failed");
  }
};

const analyzeImageWithAI = async (base64Image) => {
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.2-90b-vision-preview',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: "text",
                text: "Extract certificate data. Return ONLY JSON. Fields: candidateName, certificateTitle (CLEAN TITLE ONLY, NO generic prefixes like 'Certification in'), organization (e.g. 'Udemy'), category, skills, date, certificateId, aiSummary (formal professional style), resumeBullets."
              },
              {
                type: "image_url",
                image_url: { url: `data:image/jpeg;base64,${base64Image}` }
              }
            ]
          }
        ],
        response_format: { type: "json_object" }
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`
        }
      }
    );

    return JSON.parse(response.data.choices[0].message.content);
  } catch (error) {
    console.error("Vision AI error:", error.response?.data || error.message);
    return null;
  }
};

module.exports = { analyzeTextWithAI, analyzeImageWithAI, getCareerAdviceFromAI, generateLinkedInPostFromAI };
