import { GoogleGenAI, Type } from "@google/genai";
import { Candidate, JobPosition } from '../types';

// Initialize the AI client once with the provided API Key
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Stages 1-3: Multi-modal Input Routing & Semantic Parsing
 */
export const parseRawContent = async (rawTexts: string[]): Promise<{ resumes: Candidate[]; jobs: JobPosition[] }> => {
  const prompt = `
    [Phase: LLM-based Semantic Parser]
    Act as a high-precision entity extractor. 
    Analyze the raw input and classify segments into Resumes or Job Positions.
    Normalize all data into a strictly structured JSON format. Ensure every resume and job has a unique 'id' field, which can be a simple string like "res-1", "job-1".
    
    Raw Data:
    ---
    ${rawTexts.join('\n\n---\n\n')}
    ---
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          resumes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                experience_years: { type: Type.NUMBER },
                skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                management_experience_years: { type: Type.NUMBER }
              },
              required: ["id", "name", "experience_years", "skills"]
            }
          },
          jobs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                min_experience_years: { type: Type.NUMBER },
                required_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                needs_management: { type: Type.BOOLEAN }
              },
              required: ["id", "title", "min_experience_years", "required_skills", "needs_management"]
            }
          }
        },
        required: ["resumes", "jobs"]
      }
    }
  });

  return JSON.parse(response.text);
};

/**
 * Stages 4-6: Ontology Mapping, Graph Construction & Tagging
 */
export const buildKnowledgeGraph = async (candidates: any[], jobs: any[]) => {
  const prompt = `
    [Phase: Ontology Mapper & Feature Graph Constructor]
    1. Map synonyms (e.g., "Team Lead" -> "Management").
    2. Identify relationships between skills.
    3. Construct a Knowledge Graph structure using the provided IDs.
    4. Generate semantic tags for each entity (Node-Tagging).

    Candidates: ${JSON.stringify(candidates)}
    Jobs: ${JSON.stringify(jobs)}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          graph: {
            type: Type.OBJECT,
            properties: {
              nodes: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT, 
                  properties: { 
                    id: {type: Type.STRING}, 
                    type: {type: Type.STRING, description: "Must be 'candidate', 'job', or 'skill'"}, 
                    label: {type: Type.STRING},
                    tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["id", "type", "label", "tags"]
                } 
              },
              edges: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT, 
                  properties: { 
                    source: {type: Type.STRING}, 
                    target: {type: Type.STRING}, 
                    weight: {type: Type.NUMBER}, 
                    relation: {type: Type.STRING} 
                  },
                  required: ["source", "target", "weight", "relation"]
                } 
              }
            },
            required: ["nodes", "edges"]
          }
        },
        required: ["graph"]
      }
    }
  });

  return JSON.parse(response.text);
};

/**
 * Stages 7-9: Hybrid Reasoning & Learning-to-Rank
 * UPDATED: Strictly demands 100% evaluation coverage.
 */
export const executeHybridReasoning = async (candidates: any[], jobs: any[], graph: any) => {
  const prompt = `
    [Phase: Advanced Hybrid Reasoning Engine v2]
    
    CRITICAL INSTRUCTIONS:
    1.  **100% COVERAGE**: You MUST evaluate EVERY candidate against EVERY job. No exceptions.
    2.  **ID STRICTNESS**: Use the exact 'id' values provided in the input data.
    3.  **ADVANCED REASONING**: Do not just match keywords. Apply the following advanced logic layers:

    --- LOGIC LAYERS ---

    A. **ONTOLOGY ROLE PROFILES**: First, infer the role profile for the job. Do not confuse similar roles.
       Example Profiles:
       - 'Data Analyst': core_nodes=[SQL, Reporting, Business Insight], optional_nodes=[Python, Statistics], forbidden_nodes=[Deep Learning Research]
       - 'AI Specialist': core_nodes=[Machine Learning, Model Training, AI Algorithms], optional_nodes=[Python, Cloud Platforms], forbidden_nodes=[Customer Support]
       - 'Engineering Manager': core_nodes=[Leadership, Project Management, System Design], optional_nodes=[Specific Tech Stack], forbidden_nodes=[Individual Contributor focus]
       A candidate matching a 'forbidden_node' for a role is a poor fit.

    B. **SKILL vs. EVIDENCE**: A claimed skill is only valid if supported by evidence.
       - A "Management" skill requires 'management_experience_years' > 0.
       - High-level technical skills require sufficient 'experience_years'.
       - If evidence is weak or missing for a key required skill, apply a significant penalty ('SkillPenalty').

    C. **DYNAMIC WEIGHTS**: Adjust feature importance based on job context.
       - For job titles containing "Senior", "Lead", or "Manager", give 'experience_years' and 'management_experience_years' 1.5x weight.
       - For roles requiring many specific technical skills, weigh the breadth of 'skills' higher.

    D. **NEGATIVE MATCHING**: Some attributes are actively negative for certain roles.
       - Example: A candidate with a strong focus on "Academic Research" is a negative match for a fast-paced "DevOps Engineer" role. Apply a score penalty.
       - A candidate with only management experience is a negative match for a "Junior Developer" role.

    E. **SCORE SATURATION FIX (DAMPENING)**: Raw scores are unrealistic. Normalize all final scores to be within a realistic range of 0.15 to 0.95. A score of 0.95 should represent an almost perfect candidate, not a simple keyword match.

    --- OUTPUT REQUIREMENTS ---

    For each candidate-job pair, generate a result object with the following fields:
    - 'candidateId', 'jobId', 'pros', 'cons', 'graphInsight'
    - 'score': The final dampened score (0.15-0.95).
    - 'reasoning': A detailed, technical explanation of how the score was derived, referencing all logic layers.
    - 'executiveSummary': A **brief, non-technical summary** for a hiring manager. Example: "Recommended. Strong alignment with core needs and proven experience. Low organizational risk."
    - 'auditLog': An array detailing the key factors that influenced the score. Example: [{ "node": "Management Skill", "evidence": "5 years team lead", "impact": "+25%" }, { "node": "Missing Skill: Kubernetes", "evidence": "Not listed", "impact": "-15%" }]

    --- INPUT DATA ---
    Jobs: ${JSON.stringify(jobs.map(j => ({id: j.id, title: j.title, required_skills: j.required_skills, min_experience_years: j.min_experience_years })))}
    Candidates: ${JSON.stringify(candidates.map(c => ({id: c.id, name: c.name, skills: c.skills, experience_years: c.experience_years, management_experience_years: c.management_experience_years || 0})))}
    Knowledge Graph: ${JSON.stringify(graph)}

    Output a flat array of MatchResult objects.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            candidateId: { type: Type.STRING },
            jobId: { type: Type.STRING },
            score: { type: Type.NUMBER, description: "A dampened score from 0.15 to 0.95 indicating match quality." },
            reasoning: { type: Type.STRING, description: "A detailed, logical explanation for the calculated score." },
            pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key strengths for this match." },
            cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Potential weaknesses or gaps." },
            graphInsight: { type: Type.STRING, description: "An optional insight derived from the knowledge graph." },
            executiveSummary: { type: Type.STRING, description: "A brief, non-technical summary for a hiring manager." },
            auditLog: {
              type: Type.ARRAY,
              description: "A log of factors that influenced the score.",
              items: {
                type: Type.OBJECT,
                properties: {
                  node: { type: Type.STRING, description: "The factor being considered (e.g., a skill, experience)." },
                  evidence: { type: Type.STRING, description: "The evidence supporting the factor." },
                  impact: { type: Type.STRING, description: "The estimated impact on the score (e.g., '+15%', '-10%')." }
                },
                required: ["node", "evidence", "impact"]
              }
            }
          },
          required: ["candidateId", "jobId", "score", "reasoning", "pros", "cons", "executiveSummary", "auditLog"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};