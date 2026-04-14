import { create } from 'zustand'

type QuestionState = {
  problem_type: string
  tried: string
  context: string
  setProblemType: (val: string) => void
  setTried: (val: string) => void
  setContext: (val: string) => void
  reset: () => void
}

export const useQuestionStore = create<QuestionState>((set) => ({
  problem_type: '',
  tried: '',
  context: '',
  setProblemType: (val) => set({ problem_type: val }),
  setTried: (val) => set({ tried: val }),
  setContext: (val) => set({ context: val }),
  reset: () => set({ problem_type: '', tried: '', context: '' }),
}))
