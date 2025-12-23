export interface Candidate {
  id: string;
  name: string;
  experience_years: number;
  skills: string[];
  management_experience_years?: number;
  embeddings?: number[]; // Simulated vector representation
  tags?: string[];
}

export interface JobPosition {
  id: string;
  title: string;
  min_experience_years: number;
  required_skills: string[];
  needs_management: boolean;
  constraints?: string[];
}

export interface KnowledgeGraph {
  nodes: Array<{ id: string; type: 'candidate' | 'job' | 'skill'; label: string }>;
  edges: Array<{ source: string; target: string; weight: number; relation: string }>;
}

export interface MatchResult {
  candidateId: string;
  jobId: string;
  score: number; 
  reasoning: string;
  pros: string[];
  cons: string[];
  graphInsight?: string;
  rankIndex?: number;
  executiveSummary?: string;
  auditLog?: Array<{
    node: string;
    evidence: string;
    impact: string;
  }>;
}

export enum PipelineStage {
  INPUT_ROUTING = 1,
  VALIDATION = 2,
  SEMANTIC_PARSING = 3,
  ONTOLOGY_MAPPING = 4,
  GRAPH_CONSTRUCTION = 5,
  NODE_TAGGING_EMBEDDING = 6,
  HYBRID_REASONING = 7,
  LEARNING_TO_RANK = 8,
  RANKING_AND_EXPLAINABILITY = 9,
  HUMAN_IN_THE_LOOP = 10,
  FINAL_OUTPUT = 11
}