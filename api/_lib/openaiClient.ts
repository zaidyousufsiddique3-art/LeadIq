import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

interface Lead {
    fullName: string;
    jobTitle: string;
    companyName: string;
    companyIndustry: string;
    companySize: string;
    location: string;
    profileSummaryText: string;
    recentPostsText?: string;
}

interface ICP {
    name: string;
    description: string;
    industries: string[];
    roles: string[];
    includeKeywords: string[];
}

export async function analyzeLeadWithAI(icp: ICP, lead: Lead) {
    const prompt = `
    You are an expert sales strategist and lead qualifier.
    
    ICP (Ideal Customer Profile):
    Name: ${icp.name}
    Description: ${icp.description}
    Target Industries: ${icp.industries.join(', ')}
    Target Roles: ${icp.roles.join(', ')}
    Must-Have Keywords: ${icp.includeKeywords.join(', ')}

    LEAD SCRIPT:
    Name: ${lead.fullName}
    Role: ${lead.jobTitle}
    Company: ${lead.companyName} (${lead.companyIndustry}, ${lead.companySize})
    Location: ${lead.location}
    Summary: ${lead.profileSummaryText}
    Recent Posts: ${lead.recentPostsText || 'N/A'}

    TASK:
    Analyze this lead against the ICP.
    1. Score from 0-100.
    2. Assign Tier (A, B, C, D).
    3. Determine qualification (true/false).
    4. Explain reasoning.
    5. Identify 3 pain points derived from their data/industry.
    6. Identify 3 themes.
    7. Suggest 2 angles for outreach.
    8. Write a personalized DM (LinkedIn style).
    9. Write a personalized cold email.

    OUTPUT JSON ONLY:
    {
      "score": number,
      "tier": "A"|"B"|"C"|"D",
      "isQualified": boolean,
      "qualificationReason": "string",
      "painPoints": ["string", "string", "string"],
      "themes": ["string", "string", "string"],
      "suggestedAngles": ["string", "string"],
      "suggestedDm": "string",
      "suggestedEmail": "string"
    }
  `;

    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are a sales AI assistant. Respond in valid JSON only." },
                { role: "user", content: prompt }
            ],
            response_format: { type: "json_object" },
        });

        const content = completion.choices[0].message.content;
        if (!content) throw new Error("No content from OpenAI");

        return JSON.parse(content);
    } catch (err) {
        console.error("OpenAI Error:", err);
        throw err;
    }
}
