import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuditInterceptor } from './audit.interceptor';
import { AuditService } from './audit.service';
import { StaffController } from './staff.controller';
import { StaffGuard } from './staff.guard';

// Общие части админки: проверка сотрудника и роли, журнал изменений
@Global()
@Module({
  imports: [JwtModule.register({})],
  controllers: [StaffController],
  providers: [StaffGuard, AuditService, AuditInterceptor],
  exports: [StaffGuard, AuditService, AuditInterceptor, JwtModule],
})
export class StaffModule { }
