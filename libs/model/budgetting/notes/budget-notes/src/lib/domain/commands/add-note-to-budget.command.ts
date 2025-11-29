/**
 * Command to add a note to a budget.
 * 
 * This command encapsulates all the data needed to create a new note
 * and attach it to a specific budget within an organisation.
 */
export interface AddNoteToBudgetCommand {
  orgId: string;
  budgetId: string;
  content: string;
  title?: string;
  createdBy: string;
  isPinned?: boolean;
  tags?: string[];
}

