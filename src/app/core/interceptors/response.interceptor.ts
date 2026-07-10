import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      map(event => {
        if (event instanceof HttpResponse && event.body && typeof event.body === 'object') {
          return event.clone({ body: this.normalizeResponse(event.body, request.url) });
        }
        return event;
      })
    );
  }

  private normalizeResponse(body: any, url: string): any {
    if (!body) return body;

    // 1. Handle arrays - normalize each item
    if (Array.isArray(body)) {
      return body.map(item => this.normalizeItem(item, url));
    }

    // 2. Handle Spring Page response: { content: [...], totalElements: N, ... }
    if (body.content !== undefined && Array.isArray(body.content)) {
      return body.content.map((item: any) => this.normalizeItem(item, url));
    }

    // 3. Handle wrapper: { data: [...], message: "...", success: true/false }
    if (body.data !== undefined && body.message !== undefined && body.success !== undefined) {
      const data = body.data;
      if (Array.isArray(data)) {
        return data.map((item: any) => this.normalizeItem(item, url));
      }
      return this.normalizeItem(data, url);
    }

    // 4. Handle simple data wrapper: { data: [...] } or { data: {...} }
    if (body.data !== undefined && Object.keys(body).length === 1) {
      const data = body.data;
      if (Array.isArray(data)) {
        return data.map((item: any) => this.normalizeItem(item, url));
      }
      return this.normalizeItem(data, url);
    }

    // 5. Handle search response wrapper
    if (url.includes('/search')) {
      if (body.data !== undefined && Array.isArray(body.data)) {
        return body.data.map((item: any) => this.normalizeItem(item, url));
      }
      if (body.content !== undefined && Array.isArray(body.content)) {
        return body.content.map((item: any) => this.normalizeItem(item, url));
      }
    }

    // 6. Handle single object - normalize it
    if (typeof body === 'object' && !Array.isArray(body)) {
      return this.normalizeItem(body, url);
    }

    return body;
  }

  private normalizeItem(item: any, url: string): any {
    if (!item || typeof item !== 'object') return item;
    if (Array.isArray(item)) return item.map((i: any) => this.normalizeItem(i, url));

    const normalized: any = { ...item };

    // Map lead fields
    if (normalized.customer_name !== undefined) {
      normalized.name = normalized.customer_name;
    }
    if (normalized.company_name !== undefined) {
      normalized.company = normalized.company_name;
    }
    if (normalized.customer_email !== undefined) {
      normalized.email = normalized.customer_email;
    }
    if (normalized.lead_source !== undefined) {
      normalized.source = normalized.lead_source;
    }
    if (normalized.alternate_phone !== undefined) {
      normalized.alternatePhone = normalized.alternate_phone;
    }
    if (normalized.created_date !== undefined) {
      normalized.createdAt = normalized.created_date;
    }
    if (normalized.updated_date !== undefined) {
      normalized.updatedAt = normalized.updated_date;
    }
    if (normalized.created_by !== undefined) {
      normalized.createdBy = normalized.created_by;
    }
    if (normalized.lead_type_id !== undefined) {
      normalized.leadTypeId = normalized.lead_type_id;
    }

    // Map follow-up/reminder fields
    if (normalized.follow_up_date !== undefined && normalized.date === undefined) {
      normalized.date = normalized.follow_up_date;
    }
    if (normalized.next_follow_up_date !== undefined && normalized.date === undefined) {
      normalized.date = normalized.next_follow_up_date;
    }
    if (normalized.lead_id !== undefined && normalized.leadId === undefined) {
      normalized.leadId = normalized.lead_id;
    }
    if (normalized.title === undefined && normalized.subject !== undefined) {
      normalized.title = normalized.subject;
    }

    // Map note fields
    if (url.includes('notes') && normalized.leadName === undefined && normalized.lead_id !== undefined) {
      normalized.leadName = `Lead #${normalized.lead_id}`;
    }

    // Map lead type fields
    if (normalized.active === undefined) {
      normalized.active = true; // Default to true
    }

    return normalized;
  }
}