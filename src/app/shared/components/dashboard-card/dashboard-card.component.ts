import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-dashboard-card',
  templateUrl: './dashboard-card.component.html',
  styleUrls: ['./dashboard-card.component.scss']
})
export class DashboardCardComponent {
  @Input() title: string = '';
  @Input() value: string | number = '';
  @Input() icon: string = '';
  @Input() color: string = '#667eea';
  @Input() trend?: string;
  @Input() trendValue?: number;

  getTrendValue(): number {
    return Math.abs(this.trendValue || 0);
  }
}
