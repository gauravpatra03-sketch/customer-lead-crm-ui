import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.scss']
})
export class SearchBarComponent {
  @Output() search = new EventEmitter<string>();
  @Output() filterToggle = new EventEmitter<void>();

  searchTerm: string = '';
  filtersVisible: boolean = false;

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchTerm = input.value;
    this.search.emit(this.searchTerm);
  }

  onSearchEnter(): void {
    this.search.emit(this.searchTerm);
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.search.emit('');
  }

  toggleFilters(): void {
    this.filtersVisible = !this.filtersVisible;
    this.filterToggle.emit();
  }
}
