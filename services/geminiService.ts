
import { GoogleGenAI, Type } from "@google/genai";
import { GroundingChunk, Project, ProjectScope, User } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to truncate large objects to prevent XHR payload errors (Error Code 6)
const truncateProject = (p: any) => ({
  title: p.title,
  status: p.status,
  progress: p.progress,
  budget: p.budget,
  spent: p.spent,
  // Only send a concise summary of tasks
  taskSummary: p.tasks ? `${p.tasks.length} tasks` : 'No tasks'
});

export const getProjectInsights = async (projectData: any): Promise<string> => {
  try {
    // Limit to 3 projects to keep payload small
    const sanitizedData = Array.isArray(projectData) 
        ? projectData.slice(0, 3).map(truncateProject)
        : truncateProject(projectData);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze these projects concisely. Status and 1 major risk per project: ${JSON.stringify(sanitizedData)}`,
      config: {
        systemInstruction: "You are a project manager. Be extremely concise.",
      }
    });
    return response.text || "No insights available.";
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Unable to generate insights at this time.";
  }
};

export const codeAssistant = async (code: string, query: string): Promise<string> => {
  try {
    // Truncate code strictly to avoid token limits
    const truncatedCode = code.length > 1000 ? code.substring(0, 1000) + "...(truncated)" : code;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Code Context:\n${truncatedCode}\n\nUser Query: ${query}`,
      config: {
        systemInstruction: "You are an expert coding assistant. Provide short, correct code snippets.",
      }
    });
    return response.text || "// No response generated.";
  } catch (error) {
    console.error("Gemini Code Error:", error);
    return "// AI Assistant is currently unavailable.";
  }
};

export const auditCode = async (code: string, language: string): Promise<any[]> => {
    try {
        const truncatedCode = code.length > 3000 ? code.substring(0, 3000) + "..." : code;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Audit this ${language} code for security vulnerabilities, performance bottlenecks, and code style.`,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            severity: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                            line: { type: Type.INTEGER },
                            message: { type: Type.STRING },
                            suggestion: { type: Type.STRING }
                        }
                    }
                }
            }
        });
        if (response.text) return JSON.parse(response.text);
        return [];
    } catch (e) {
        console.error("Gemini Audit Error", e);
        return [{ severity: 'Low', line: 0, message: 'Audit service unavailable', suggestion: 'Try again later' }];
    }
};

export const runCodeSimulation = async (code: string, language: string): Promise<string> => {
  try {
    // Truncate if too long to avoid token limits
    const truncatedCode = code.length > 4000 ? code.substring(0, 4000) + "...(truncated)" : code;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Act as a compiler/interpreter. Execute this ${language} code and return ONLY the standard output (stdout) and standard error (stderr).
      
      Code:
      ${truncatedCode}

      Rules:
      1. Return ONLY the raw output.
      2. If there are syntax errors, output the error message.
      3. Do NOT wrap in markdown code blocks (no \`\`\`).
      4. Do NOT provide explanations. Just the output.`,
    });
    return response.text ? response.text.trim() : "";
  } catch (error) {
    console.error("Gemini Execution Error:", error);
    return "Error: Execution simulation unavailable. Check API Key or connectivity.";
  }
};

export const generateSmartContract = async (clientName: string, projectName: string, budget: number, terms: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Draft a professional freelance service agreement (Smart Contract) between Client "${clientName}" and Freelancer for project "${projectName}" with a budget of INR ${budget}. 
            
            Key Scope/Terms: ${terms}. 
            
            Structure it with: 
            1. Definitions
            2. Scope of Services
            3. Payment Terms
            4. Intellectual Property
            5. Confidentiality
            6. Termination
            
            Return ONLY the contract text in Markdown format.`,
            config: {
                systemInstruction: "You are a top-tier legal AI assistant. Keep language formal, precise, and protective of both parties."
            }
        });
        return response.text || "Unable to generate contract.";
    } catch (e) {
        console.error("Contract Gen Error", e);
        return "Contract generation failed.";
    }
};

export const generateProjectScope = async (prompt: string): Promise<ProjectScope | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Create detailed project scope for: ${prompt}`,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                     type: Type.OBJECT,
                     properties: {
                         projectTitle: { type: Type.STRING },
                         executiveSummary: { type: Type.STRING },
                         estimatedBudget: { type: Type.STRING },
                         estimatedDuration: { type: Type.STRING },
                         recommendedTechStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                         phases: {
                             type: Type.ARRAY,
                             items: {
                                 type: Type.OBJECT,
                                 properties: {
                                     phaseName: { type: Type.STRING },
                                     duration: { type: Type.STRING },
                                     keyDeliverables: { type: Type.ARRAY, items: { type: Type.STRING } }
                                 }
                             }
                         },
                         teamStructure: {
                             type: Type.ARRAY,
                             items: {
                                 type: Type.OBJECT,
                                 properties: {
                                     role: { type: Type.STRING },
                                     count: { type: Type.INTEGER },
                                     avgCost: { type: Type.STRING },
                                     skills: { type: Type.ARRAY, items: { type: Type.STRING } }
                                 }
                             }
                         }
                     }
                }
            }
        });
        
        if (response.text) {
            return JSON.parse(response.text) as ProjectScope;
        }
        return null;
    } catch (e) {
        console.error("Gemini Scope Error:", e);
        return null;
    }
};

export const analyzeProjectRisks = async (project: Project): Promise<string> => {
    try {
        const minimalProject = truncateProject(project);
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze risks: ${JSON.stringify(minimalProject)}`,
            config: {
                systemInstruction: "Identify 3 key risks and mitigation. Bullet points only."
            }
        });
        return response.text || "No risks detected.";
    } catch (e) {
        console.error("Gemini Risk Error:", e);
        return "Risk analysis unavailable.";
    }
};

export const analyzeCareerPath = async (user: User): Promise<string> => {
    try {
        const profile = { 
            role: user.role, 
            skills: (user.skills || []).slice(0, 10), // Limit skills
            exp: user.experienceYears || 0 
        };
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Career advice for: ${JSON.stringify(profile)}`,
            config: {
                systemInstruction: "You are a career coach. Provide 3 bullet points on growth."
            }
        });
        return response.text || "No advice available.";
    } catch (e) {
        console.error("Gemini Career Error:", e);
        return "Career analysis unavailable.";
    }
};

export const generateFreelancerProposal = async (user: User, jobDescription: string, jobTitle: string): Promise<string> => {
    try {
        const profile = `Name: ${user.name}, Skills: ${(user.skills || []).join(', ')}, Exp: ${user.experienceYears} years`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Write a professional, persuasive, and concise project proposal/cover letter.
            
            Freelancer Profile: ${profile}
            Job Title: ${jobTitle}
            Job Details: ${jobDescription}
            
            Rules:
            1. Keep it under 200 words.
            2. Highlight specific matching skills.
            3. Professional but enthusiastic tone.
            4. Do not include placeholders like "[Your Name]" - use the provided name.`,
        });
        return response.text || "I am very interested in this role and have the required skills.";
    } catch (e) {
        console.error("Proposal Gen Error:", e);
        return "I am very interested in this role and believe my skills are a great match.";
    }
};

export const parseResume = async (text: string): Promise<{ name: string, skills: string[], experienceYears: number } | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Extract the candidate's name, list of technical skills, and total years of experience from this resume text.
            Resume: "${text.substring(0, 5000)}"
            `,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                        experienceYears: { type: Type.INTEGER }
                    }
                }
            }
        });
        if (response.text) return JSON.parse(response.text);
        return null;
    } catch (e) {
        console.error("Resume Parse Error", e);
        return null;
    }
};

export const findLogistics = async (location: string, query: string): Promise<{text: string, chunks: GroundingChunk[]}> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Find ${query} near ${location}. List 3 places.`,
            config: {
                tools: [{ googleMaps: {} }],
            }
        });
        
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[] || [];
        return { text: response.text || '', chunks };
    } catch (e) {
        console.error("Gemini Maps Error:", e);
        return { text: "Search unavailable at the moment.", chunks: [] };
    }
};

export const parseMeetingNotes = async (transcript: string): Promise<any[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Extract actionable tasks from this meeting transcript.
      Transcript: "${transcript}"
      
      Return a JSON array where each item has: "title" (string), "assignee" (string or 'Unassigned'), "priority" (High/Medium/Low), "dueDate" (YYYY-MM-DD, infer closest future date or use today).`,
      config: {
        responseMimeType: 'application/json',
         responseSchema: {
             type: Type.ARRAY,
             items: {
                 type: Type.OBJECT,
                 properties: {
                     title: { type: Type.STRING },
                     assignee: { type: Type.STRING },
                     priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] },
                     dueDate: { type: Type.STRING }
                 }
             }
         }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error("Meeting Parse Error", e);
    return [];
  }
};

export const scoutTalent = async (query: string, profiles: any[]): Promise<any[]> => {
  try {
    const miniProfiles = profiles.map(p => ({ id: p.id, name: p.name, skills: p.skills, role: p.role }));
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Rank these freelancers for the requirement: "${query}".
      Candidates: ${JSON.stringify(miniProfiles)}
      
      Return top 3 best matches. For each, explain WHY in 1 short sentence ("reason").`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
             type: Type.ARRAY,
             items: {
                 type: Type.OBJECT,
                 properties: {
                     id: { type: Type.STRING },
                     matchScore: { type: Type.INTEGER },
                     reason: { type: Type.STRING }
                 }
             }
         }
      }
    });
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error("Scout Error", e);
    return [];
  }
};

export const getGeneralSupport = async (message: string, user: User, history: {role: string, text: string}[]): Promise<string> => {
    try {
        const context = `
        You are "SkillSync AI", the intelligent support assistant for the SkillSync Platform.
        Current User: ${user.name} (${user.role}).
        Platform Features:
        - Dashboard: Wallet, Active Hires, Project Health.
        - Marketplace: Post jobs (Business), Apply to jobs (Freelancer).
        - Project Tracker: Kanban board, AI Risk Analysis, Smart Contract Generation.
        - Coding Env: In-browser IDE with multi-language support and AI Code Assistant.
        - License Store: Buy software licenses (Adobe, AWS, etc.) directly.
        - Logistics: Find suppliers/warehouses on a map.
        
        Goal: Answer queries, provide platform guidance, or give strategic advice based on user role.
        Keep answers helpful, concise, and professional. Use markdown for formatting.
        `;

        const chatHistory = history.map(h => ({
            role: h.role === 'ai' ? 'model' : 'user',
            parts: [{ text: h.text }]
        }));

        const chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: { systemInstruction: context },
            history: chatHistory
        });

        const response = await chat.sendMessage({ message });
        return response.text || "I'm having trouble connecting right now.";
    } catch (e) {
        console.error("Support Chat Error", e);
        return "SkillSync AI is currently offline. Please try again later.";
    }
};
