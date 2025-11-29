# Budget Notes - CQRS Command Implementation

This library implements the **Command side** of the CQRS pattern for the "Add Note to Budget" feature in the Kujali finance application.

## Overview

Budget notes allow users to attach comments, decisions, and important information to budgets, enabling better collaboration and documentation of budget-related discussions.

## Architecture

This library follows the **CQRS (Command Query Responsibility Segregation)** pattern using:
- `@iote/cqrs` - Core CQRS interfaces and handler tools
- `@ngfi/functions` - Firebase Cloud Functions integration

## Structure

```
libs/model/budgetting/notes/budget-notes/
├── src/
│   ├── lib/
│   │   ├── budget-note.interface.ts           # Domain model
│   │   └── domain/
│   │       ├── commands/
│   │       │   ├── add-note-to-budget.command.ts   # Command interface
│   │       │   └── add-note-to-budget.result.ts    # Result interface
│   │       └── handlers/
│   │           └── add-note-to-budget.handler.ts   # Command handler
│   └── index.ts                                # Barrel exports
```

## Domain Model

### BudgetNote
Represents a note attached to a budget.

**Key Fields:**
- `budgetId` - Foreign key to the budget
- `orgId` - Foreign key to the organisation (multi-tenancy)
- `content` - The note text content
- `title` - Optional note title
- `isPinned` - Flag for important notes
- `tags` - Optional categorization tags

Inherits from `IObject`: `id`, `createdBy`, `createdOn`, `updatedOn`

## Command Implementation

### AddNoteToBudgetCommand
Encapsulates the data needed to create a budget note.

**Required Fields:**
- `orgId` - Organisation ID
- `budgetId` - Budget ID
- `content` - Note content
- `createdBy` - User ID of creator

**Optional Fields:**
- `title` - Note title
- `isPinned` - Pin flag
- `tags` - Categorization tags

### AddNoteToBudgetHandler
Processes the command and creates the budget note.

**Validation Rules:**
- All required fields must be present and non-empty
- Content cannot exceed 5000 characters
- Title cannot exceed 200 characters (if provided)

**Process Flow:**
1. Validate command data
2. Get repository using `tools.getRepository()`
3. Create BudgetNote entity
4. Persist using `repository.create()`
5. Return result with created note

**Repository Path:**
```
orgs/{orgId}/budgets/{budgetId}/notes
```

## Usage Example

```typescript
import { AddNoteToBudgetHandler, AddNoteToBudgetCommand } from '@kujali/model/budgetting/notes/budget-notes';

const handler = new AddNoteToBudgetHandler();

const command: AddNoteToBudgetCommand = {
  orgId: 'org-123',
  budgetId: 'budget-456',
  content: 'Approved by finance team on 2024-01-15',
  title: 'Approval Note',
  createdBy: 'user-789',
  isPinned: true,
  tags: ['approval', 'finance']
};

const result = await handler.execute(command, context, tools);
// result.note contains the created BudgetNote with generated ID
```

## Deployment

This handler is designed to be deployed as a **Firebase Cloud Function** using the serverless architecture pattern.

### Integration Steps

1. **Create Function Registration** in `apps/kujali-functions/src/app/budgeting/`:

```typescript
import { RestRegistrar } from '@ngfi/functions';
import { KujaliFunction } from '../../../environments/kujali-func.class';
import { AddNoteToBudgetHandler } from '@kujali/model/budgetting/notes/budget-notes';

const addNoteToBudgetHandler = new AddNoteToBudgetHandler();

export const addNoteToBudget = new KujaliFunction(
  'addNoteToBudget',
  new RestRegistrar(),
  [],
  addNoteToBudgetHandler
).build();
```

2. **Export in main functions file** (`apps/kujali-functions/src/main.ts`):

```typescript
export { addNoteToBudget } from './app/budgeting/add-note-to-budget.function';
```

3. **Deploy to Firebase:**

```bash
firebase deploy --only functions:addNoteToBudget
```

### Serverless Characteristics

- **Stateless**: Each invocation is independent
- **Auto-scaling**: Firebase automatically scales based on demand
- **Pay-per-use**: Only charged for actual execution time
- **Cold starts**: First invocation may have latency (mitigated by keeping functions warm)

## Building

Run `nx build model-budgetting-notes-budget-notes` to build the library.

## Running unit tests

Run `nx test model-budgetting-notes-budget-notes` to execute the unit tests via [Jest](https://jestjs.io).

## Running lint

Run `nx lint model-budgetting-notes-budget-notes` to execute the lint via [ESLint](https://eslint.org/).

## Dependencies

- `@iote/bricks` - Base types and interfaces
- `@iote/cqrs` - CQRS pattern implementation
- `@ngfi/functions` - Firebase Functions integration
