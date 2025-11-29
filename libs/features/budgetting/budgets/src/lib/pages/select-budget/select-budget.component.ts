import { Component, OnInit, ViewChild, inject, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { BehaviorSubject, combineLatest, map, takeUntil, Subject } from 'rxjs';

import { Logger } from '@iote/bricks-angular';

import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';

import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';

import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';


@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', 
              '../../components/budget-view-styles.scss'],
})
/** List of all active budgets on the system. */
export class SelectBudgetPageComponent implements OnInit, OnDestroy
{
  // Injected dependencies using inject()
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  // Destroy subject for cleanup
  private destroy$ = new Subject<void>();

  // Signal-like behavior using BehaviorSubject
  private _showFilter$ = new BehaviorSubject<boolean>(false);
  showFilter$ = this._showFilter$.asObservable();

  // Computed-like behavior using combineLatest
  allBudgets$ = combineLatest([
    this._orgBudgets$$.get(),
    this._budgets$$.get()
  ]).pipe(
    map(([overview, budgets]) => {
      if (!overview || !budgets) {
        return { overview: [], budgets: [] };
      }

      const flatOverview = __flatMap(overview) || [];
      const flatBudgets = __flatMap(budgets) || [];
      const transformedBudgets = flatBudgets.map((budget: any) => {
        const updatedBudget = { ...budget };
        updatedBudget['endYear'] = budget.startYear + budget.duration - 1;
        return updatedBudget;
      });

      return {
        overview: flatOverview,
        budgets: transformedBudgets
      };
    }),
    takeUntil(this.destroy$)
  );

  constructor() {
    // Effect-like behavior using subscription
    this.allBudgets$.subscribe(budgets => {
      if (budgets.budgets.length > 0) {
        this._logger.log(() => `Loaded ${budgets.budgets.length} budgets`);
      }
    });
  }

  // Getter for template access
  get showFilter(): boolean {
    return this._showFilter$.value;
  }

  // Getter for template access
  get allBudgets() {
    // This will be used with async pipe in template
    return this.allBudgets$;
  }

  ngOnInit() {
    // No longer needed - signals are initialized in constructor
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    // this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  fieldsFilter(value: any) {    
    // this.filter$$.next(value);
  }

  toogleFilter(value: boolean) {
    this._showFilter$.next(value);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  openDialog(parent : Budget | false): void 
  {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false
    });

    dialog.afterClosed().pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      // Dialog after action
    });
  }

  /** 
   * @TODO - Review and fix
   * Returns true if the budget can be activated */
  canPromote(record: BudgetRecord) {
    // Get's set on Budget Read from user privileges and budget status.
    return (record.budget as any).canBeActivated;
  }

  /** Activate budget -> Promote to be used in  */
  setActive(record: BudgetRecord) 
  {
    const toSave = ___cloneDeep(record.budget);

    // Clean up budget record values.
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    // Set Active
    toSave.status = BudgetStatus.InUse;

    (<any> record).updating = true;
    // Fire update
    this._budgets$$.update(toSave)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        (<any> record).updating = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as an active budget for this org.`) 
      });
  }
}