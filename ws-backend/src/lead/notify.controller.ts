import { BadRequestException, Controller, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { SettingsService } from 'src/settings/settings.service';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Audit, Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { LeadTelegramService } from './lead-telegram.service';

const stamp = () => new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// «Заявки в Telegram»: проверка подключения тестовым сообщением
@Controller('notify')
@UseGuards(StaffGuard)
@UseInterceptors(AuditInterceptor)
export class NotifyController {
  constructor(private settings: SettingsService, private tg: LeadTelegramService) { }

  @Post('test')
  @Section('notify', 'Заявки в Telegram')
  @Audit('Проверка подключения Telegram')
  async test() {
    const n: any = (await this.settings.get('notify')) || {};
    const t: any = n;
    const token = t.token || undefined;
    const chat = t.chat || n.chat || undefined;
    if (!chat) throw new BadRequestException('Укажите ID группы');
    const text = this.tg.buildText('ORDER', [{ k: 'Клиент', v: 'Тест' }, { k: 'Телефон', v: '+7 000 000-00-00' }, { k: 'Комментарий', v: 'Проверка подключения из админки' }], { number: 'TEST' });
    try {
      await this.tg.send('test', text, { token, chat: String(chat), buttons: false });
      await this.settings.set('notify', { ...n, connected: true, chat, log: [{ t: stamp(), s: 'Тестовое сообщение доставлено' }, ...(n.log || [])].slice(0, 30) });
      return { ok: true };
    } catch (e) {
      const msg = String(e?.response?.body?.description || e?.message || e);
      await this.settings.set('notify', { ...n, connected: false, log: [{ t: stamp(), s: `Ошибка: ${msg}` }, ...(n.log || [])].slice(0, 30) });
      throw new BadRequestException(`Telegram: ${msg}`);
    }
  }
}
