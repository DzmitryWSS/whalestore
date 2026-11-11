import { SetMetadata } from '@nestjs/common';

// к какому разделу админки относится маршрут (проверка роли + запись в журнал)
export const Section = (key: string, title?: string) => SetMetadata('admin:section', { key, title: title || key });
// текст для журнала изменений
export const Audit = (message: string) => SetMetadata('admin:audit', message);
