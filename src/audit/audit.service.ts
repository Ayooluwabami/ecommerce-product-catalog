import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(private readonly databaseService: DatabaseService) {}

  async log(auditData: Partial<AuditLog>): Promise<void> {
    try {
      await this.databaseService.knex('audit_logs').insert({
        ...auditData,
        old_values: auditData.old_values ? JSON.stringify(auditData.old_values) : null,
        new_values: auditData.new_values ? JSON.stringify(auditData.new_values) : null,
        created_at: new Date(),
      });
    } catch (error) {
      // Log audit failures but don't throw to avoid breaking main operations
      console.error('Audit logging failed:', error);
    }
  }

  async getAuditLogs(filters: {
    user_id?: number;
    resource_type?: string;
    resource_id?: number;
    action?: string;
    start_date?: Date;
    end_date?: Date;
    page?: number;
    limit?: number;
  }): Promise<{ data: AuditLog[]; total: number }> {
    const query = this.databaseService.knex('audit_logs')
      .leftJoin('users', 'audit_logs.user_id', 'users.id')
      .select(
        'audit_logs.*',
        'users.email as user_email',
        'users.first_name as user_first_name',
        'users.last_name as user_last_name'
      );

    if (filters.user_id) {
      query.where('audit_logs.user_id', filters.user_id);
    }

    if (filters.resource_type) {
      query.where('audit_logs.resource_type', filters.resource_type);
    }

    if (filters.resource_id) {
      query.where('audit_logs.resource_id', filters.resource_id);
    }

    if (filters.action) {
      query.where('audit_logs.action', filters.action);
    }

    if (filters.start_date) {
      query.where('audit_logs.created_at', '>=', filters.start_date);
    }

    if (filters.end_date) {
      query.where('audit_logs.created_at', '<=', filters.end_date);
    }

    const total = await query.clone().count('* as count').first();
    
    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const offset = (page - 1) * limit;

    const data = await query
      .orderBy('audit_logs.created_at', 'desc')
      .limit(limit)
      .offset(offset);

    return {
      data: data.map(item => ({
        ...item,
        old_values: item.old_values ? JSON.parse(item.old_values) : null,
        new_values: item.new_values ? JSON.parse(item.new_values) : null,
      })),
      total: total.count,
    };
  }
}