import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AuditService } from '../../audit/audit.service';
import { AUDIT_KEY, AuditOptions } from '../decorators/audit.decorator';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly auditService: AuditService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const auditOptions = this.reflector.get<AuditOptions>(AUDIT_KEY, context.getHandler());

    if (!auditOptions) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    return next.handle().pipe(
      tap(result => {
        this.auditService.log({
          user_id: user?.id,
          action: auditOptions.action,
          resource_type: auditOptions.resourceType,
          resource_id: request.params?.id ? parseInt(request.params.id) : undefined,
          new_values: request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH' 
            ? request.body 
            : undefined,
          ip_address: request.ip,
          user_agent: request.get('User-Agent'),
        });
      }),
    );
  }
}