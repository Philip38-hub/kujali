import { BudgetNote } from '../../budget-note.interface';

/**
 * Result returned after successfully adding a note to a budget.
 * 
 * Contains the created note with all its properties including the generated ID.
 */
export interface AddNoteToBudgetResult {
  note: BudgetNote;
  success: boolean;
  message?: string;
}

