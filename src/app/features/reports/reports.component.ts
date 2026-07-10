import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { SnackbarService } from '../../core/services/snackbar.service';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements OnInit {
  reportData: any = {
    leadsByStatus: [],
    leadsBySource: [],
    leadsByType: [],
    conversionRate: 0,
    totalLeads: 0,
    convertedLeads: 0
  };

  constructor(
    private apiService: ApiService,
    private snackbarService: SnackbarService
  ) {}

  ngOnInit(): void {
    this.loadReportData();
  }

  loadReportData(): void {
    this.apiService.get<any>('/reports/summary').subscribe({
      next: (data) => {
        // Normalize data - handle both array and object formats from backend
        this.reportData = {
          ...this.reportData,
          ...data,
          leadsByStatus: this.normalizeChartData(data.leadsByStatus, 'status'),
          leadsBySource: this.normalizeChartData(data.leadsBySource, 'source'),
          leadsByType: this.normalizeChartData(data.leadsByType, 'type')
        };
      },
      error: () => {
        this.snackbarService.showError('Failed to load report data');
      }
    });
  }

  private normalizeChartData(data: any, labelKey: string): any[] {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    // Convert object like {NEW: 5, CONTACTED: 3} to [{status: 'NEW', count: 5}, ...]
    if (typeof data === 'object') {
      return Object.entries(data).map(([key, value]) => ({
        [labelKey]: key,
        count: typeof value === 'number' ? value : 0
      }));
    }
    return [];
  }

  exportToExcel(): void {
    const data = [
      ['Status', 'Count'],
      ...this.reportData.leadsByStatus.map((item: any) => [item.status, item.count])
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leads Report');
    XLSX.writeFile(wb, 'leads-report.xlsx');
    this.snackbarService.showSuccess('Excel report exported successfully');
  }

  exportToPDF(): void {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Leads Report', 14, 22);
    
    doc.setFontSize(12);
    let y = 40;
    
    doc.text('Summary', 14, y);
    y += 10;
    doc.text(`Total Leads: ${this.reportData.totalLeads}`, 14, y);
    y += 10;
    doc.text(`Converted Leads: ${this.reportData.convertedLeads}`, 14, y);
    y += 10;
    doc.text(`Conversion Rate: ${this.reportData.conversionRate}%`, 14, y);
    
    y += 20;
    doc.text('Leads by Status', 14, y);
    y += 10;
    
    this.reportData.leadsByStatus.forEach((item: any) => {
      doc.text(`${item.status}: ${item.count}`, 14, y);
      y += 10;
    });
    
    doc.save('leads-report.pdf');
    this.snackbarService.showSuccess('PDF report exported successfully');
  }
}
