export interface Question {
  id: string // UUID
  user_id: number
  knowledge_document_id: string[] | null
  problem_type:
    | 'terminology'
    | 'procedure'
    | 'error'
    | 'prerequisite'
    | 'understanding'
    | 'unclassified'
  tried: string | null
  context: string
  generated_reference: string | null
  generated_question: string | null
  is_resolved: boolean
  status: 'draft' | 'processing' | 'completed' | 'failed'
  error_message:
    | 'OPENAI_API_ERROR'
    | 'TIMEOUT'
    | 'NO_RELEVANT_DOCS'
    | 'UNAUTHORIZED'
    | 'INVALID_INPUT'
    | 'System Error'
    | null
  created_at: string
  updated_at: string
}
