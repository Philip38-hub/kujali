import { IObject } from '@iote/bricks';

/**
 * Budget Note - A note attached to a budget for tracking comments, decisions, or important information.
 *
 * Notes help teams collaborate and document budget-related decisions and discussions.
 */
export interface BudgetNote extends IObject
{
  budgetId: string;
  orgId: string;
  content: string;
  title?: string;
  isPinned?: boolean;
  tags?: string[];
}

