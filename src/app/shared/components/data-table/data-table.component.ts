import { Component, Input, Output, EventEmitter, ViewChild, OnChanges, OnInit, OnDestroy } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { SearchService } from '../../../core/services/search.service';
import { Subscription } from 'rxjs';

export interface FilterField {
  key: string;
  label: string;
  type: 'text' | 'select';
  options?: { value: string; label: string }[];
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss']
})
export class DataTableComponent<T> implements OnChanges, OnInit, OnDestroy {
  @Input() columns: string[] = [];
  @Input() displayedColumns: string[] = [];
  @Input() columnHeaders: { [key: string]: string } = {};
  @Input() data: T[] = [];
  @Input() actions: boolean = false;
  @Input() title: string = '';
  @Input() filterFields: FilterField[] = [];

  @Output() edit = new EventEmitter<T>();
  @Output() delete = new EventEmitter<T>();
  @Output() view = new EventEmitter<T>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<T>();
  searchTerm: string = '';
  filtersVisible: boolean = false;
  filterValues: { [key: string]: string } = {};
  private searchSubscription: Subscription = new Subscription();

  get dataColumns(): string[] {
    return this.displayedColumns.filter(col => col !== 'actions');
  }

  constructor(private searchService: SearchService) {}

  ngOnInit(): void {
    // Subscribe to global search from toolbar
    this.searchSubscription.add(
      this.searchService.search$.subscribe((searchTerm: string) => {
        this.searchTerm = searchTerm;
        this.triggerFilter();
      })
    );
  }

  ngOnChanges(): void {
    this.dataSource.data = this.data;
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
    if (this.sort) {
      this.dataSource.sort = this.sort;
    }
    this.setupFilterPredicate();
  }

  ngOnDestroy(): void {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  private setupFilterPredicate(): void {
    this.dataSource.filterPredicate = (row: any, filter: string) => {
      const search = (this.searchTerm || '').trim().toLowerCase();
      // Search across all displayed columns (empty search = match all)
      const matchesSearch = !search ||
        JSON.stringify(row).toLowerCase().includes(search);

      // Field filters
      const matchesFilters = Object.keys(this.filterValues).every(key => {
        const val = this.filterValues[key];
        if (!val) return true;
        const cell = (row[key] ?? '').toString().toLowerCase();
        return cell.includes(val.toLowerCase());
      });

      return matchesSearch && matchesFilters;
    };
  }

  // Use a non-empty sentinel so the predicate always runs even when the search box is empty
  private triggerFilter(): void {
    this.dataSource.filter = ' ';
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  onEdit(row: T): void {
    this.edit.emit(row);
  }

  onDelete(row: T): void {
    this.delete.emit(row);
  }

  onView(row: T): void {
    this.view.emit(row);
  }

  getColumnHeader(column: string): string {
    return this.columnHeaders[column] || column;
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    this.triggerFilter();
  }

  onFilterToggle(): void {
    this.filtersVisible = !this.filtersVisible;
  }

  onFilterChange(key: string, value: string): void {
    this.filterValues[key] = value;
    // Re-trigger the predicate using the current search term
    this.triggerFilter();
  }

  clearFilters(): void {
    this.filterValues = {};
    this.filterFields.forEach(f => {
      const el = document.querySelector(`[data-filter="${f.key}"]`) as HTMLInputElement | HTMLSelectElement | null;
      if (el) el.value = '';
    });
    this.triggerFilter();
  }

  getStatusCssClass(status: string): string {
    if (!status) return '';
    const classMap: { [key: string]: string } = {
      'NEW': 'status-new',
      'CONTACTED': 'status-contacted',
      'INTERESTED': 'status-interested',
      'FOLLOW_UP': 'status-follow-up',
      'FOLLOW UP': 'status-follow-up',
      'NEGOTIATION': 'status-negotiation',
      'VISIT_SCHEDULED': 'status-visit-scheduled',
      'VISIT SCHEDULED': 'status-visit-scheduled',
      'CLOSED_WON': 'status-closed-won',
      'CLOSED WON': 'status-closed-won',
      'WON': 'status-won',
      'CLOSED_LOST': 'status-closed-lost',
      'CLOSED LOST': 'status-closed-lost',
      'LOST': 'status-lost',
      'NOT_INTERESTED': 'status-not-interested',
      'NOT INTERESTED': 'status-not-interested'
    };
    return classMap[status] || 'status-new';
  }

  getPriorityCssClass(priority: string): string {
    if (!priority) return '';
    const classMap: { [key: string]: string } = {
      'HOT': 'priority-hot',
      'WARM': 'priority-warm',
      'COLD': 'priority-cold'
    };
    return classMap[priority] || 'priority-cold';
  }
}