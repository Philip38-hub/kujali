import { HandlerTools } from '@iote/cqrs';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';

import { BudgetNote } from '../../budget-note.interface';
import { AddNoteToBudgetCommand } from '../commands/add-note-to-budget.command';
import { AddNoteToBudgetResult } from '../commands/add-note-to-budget.result';

/**
 * Repository path factory for budget notes
 * Pattern: orgs/{orgId}/budgets/{budgetId}/notes
 */
const BUDGET_NOTES_REPO = (orgId: string, budgetId: string) => 
  `orgs/${orgId}/budgets/${budgetId}/notes`;

/**
 * Handler for adding a note to a budget.
 * 
 * This handler implements the Command side of CQRS pattern for the "Add Note to Budget" feature.
 * 
 * Responsibilities:
 * 1. Validate the command data
 * 2. Create a BudgetNote entity from the command
 * 3. Persist the note using the repository
 * 4. Return the result with the created note
 * 
 * @extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
 */
export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> 
{
  /**
   * Executes the add note to budget command.
   * 
   * @param command - The command containing note data
   * @param context - Function execution context
   * @param tools - Handler tools (Logger, Repository factory)
   * @returns Promise resolving to the result with the created note
   */
  public async execute(
    command: AddNoteToBudgetCommand, 
    context: FunctionContext, 
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult> 
  {
    tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Adding note to budget ${command.budgetId} for org ${command.orgId}`);

    // Step 1: Validate the command
    this._validateCommand(command, tools);

    // Step 2: Get the repository for budget notes
    const notesRepo = tools.getRepository<BudgetNote>(
      BUDGET_NOTES_REPO(command.orgId, command.budgetId)
    );

    // Step 3: Create the budget note entity
    const budgetNote: BudgetNote = {
      budgetId: command.budgetId,
      orgId: command.orgId,
      content: command.content,
      title: command.title,
      createdBy: command.createdBy,
      createdOn: new Date(),
      isPinned: command.isPinned || false,
      tags: command.tags || []
    };

    tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Creating note with content length: ${command.content.length}`);

    // Step 4: Persist the note using repository
    const createdNote = await notesRepo.create(budgetNote);

    tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Successfully created note with ID: ${createdNote.id}`);

    // Step 5: Return the result
    return {
      note: createdNote,
      success: true,
      message: 'Budget note created successfully'
    };
  }

  /**
   * Validates the command data before processing.
   * 
   * @param command - The command to validate
   * @param tools - Handler tools for logging
   * @throws Error if validation fails
   */
  private _validateCommand(command: AddNoteToBudgetCommand, tools: HandlerTools): void 
  {
    tools.Logger.log(() => `[AddNoteToBudgetHandler]._validateCommand: Validating command`);

    // Validate required fields
    if (!command.orgId || command.orgId.trim() === '') {
      tools.Logger.error(() => `[AddNoteToBudgetHandler]._validateCommand: orgId is required`);
      throw new Error('Organisation ID is required');
    }

    if (!command.budgetId || command.budgetId.trim() === '') {
      tools.Logger.error(() => `[AddNoteToBudgetHandler]._validateCommand: budgetId is required`);
      throw new Error('Budget ID is required');
    }

    if (!command.content || command.content.trim() === '') {
      tools.Logger.error(() => `[AddNoteToBudgetHandler]._validateCommand: content is required and cannot be empty`);
      throw new Error('Note content is required and cannot be empty');
    }

    if (!command.createdBy || command.createdBy.trim() === '') {
      tools.Logger.error(() => `[AddNoteToBudgetHandler]._validateCommand: createdBy is required`);
      throw new Error('Creator user ID is required');
    }

    // Validate content length (max 5000 characters)
    if (command.content.length > 5000) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler]._validateCommand: content exceeds maximum length`);
      throw new Error('Note content cannot exceed 5000 characters');
    }

    // Validate title length if provided
    if (command.title && command.title.length > 200) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler]._validateCommand: title exceeds maximum length`);
      throw new Error('Note title cannot exceed 200 characters');
    }

    tools.Logger.log(() => `[AddNoteToBudgetHandler]._validateCommand: Validation successful`);
  }
}

