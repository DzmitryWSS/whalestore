import { BadRequestException, Body, Controller, Get, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { ArrayMaxSize, IsArray, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PrismaService } from 'src/prisma.service';
import { SettingsService } from 'src/settings/settings.service';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Audit, Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { PLProduct, missingVariants, norm, parseSources } from './pricelist.parser';
import { DEFAULT_RULES, PLRule, RULES_VERSION } from './pricelist.rules';

class SourceDto { @IsString() @MaxLength(100) name: string; @IsString() @MaxLength(60000) text: string; }
class ParseDto {
  @IsOptional() @IsString() @MaxLength(60000) text?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(10) @ValidateNested({ each: true }) @Type(() => SourceDto) sources?: SourceDto[];
  // current (maybe not yet autosaved) settings of the page: «Обновить цены» recalculates with them
  @IsOptional() @IsNumber() @Min(0) markup?: number;
  @IsOptional() @IsString() missing?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(50) rules?: any[];
}
class RestockDto { @IsString() @MaxLength(60) ruleId: string; }
class ApplyItem {
  @IsString() variantId: string;
  @IsOptional() @IsString() simId?: string;
  @IsNumber() @Min(0) price: number;
}
class ApplyDto {
  @IsArray() @ArrayMaxSize(2000) @ValidateNested({ each: true }) @Type(() => ApplyItem) items: ApplyItem[];
  @IsOptional() @IsArray() markOut?: string[];
}

// правка категории из настройки до обновления набора: добавляем только то, чего в ней нет
const firstKey = (l: string) => norm(l.split('=')[0].split(',')[0] || '');
const mergeLines = (cur = '', def = '') => {
  const have = new Set(String(cur).split('\n').filter(l => l.includes('=')).flatMap(l => l.split('=')[0].split(',').map(norm).filter(Boolean)));
  const extra = String(def).split('\n').filter(l => l.includes('=') && firstKey(l) && !have.has(firstKey(l)));
  return extra.length ? (cur ? cur.replace(/\n+$/, '') + '\n' : '') + extra.join('\n') : cur;
};
function upgradeRule(r: PLRule): PLRule {
  const d = DEFAULT_RULES.find(x => x.id === r.id);
  if (!d) return r;
  const flags: (keyof PLRule)[] = ['strict', 'tokens', 'watch', 'fit', 'gw', 'dy'];
  const out: PLRule = { ...r };
  // у iPhone и «Остального» своих флагов нет; у остальных — берём из набора
  flags.forEach(f => { if (d[f] && out[f] == null) (out as any)[f] = d[f]; });
  if (out.sim == null) out.sim = d.sim;
  out.match = mergeKeys(out.match, d.match);
  out.models = mergeLines(out.models, d.models);
  out.aliases = mergeLines(out.aliases, d.aliases);
  out.v2 = RULES_VERSION;
  return out;
}
// ключи категории (через запятую): добавляем отсутствующие, например canon, kodak, sony, nikon в «Камеры»
const mergeKeys = (cur = '', def = '') => {
  const have = new Set(String(cur).split(',').map(norm).filter(Boolean));
  const extra = String(def).split(',').map(x => x.trim()).filter(x => x && !have.has(norm(x)));
  return extra.length ? (cur ? cur + ', ' : '') + extra.join(', ') : cur;
};

const stamp = () => new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

@Controller('pricelist')
@UseGuards(StaffGuard)
@UseInterceptors(AuditInterceptor)
export class PricelistController {
  constructor(private prisma: PrismaService, private settings: SettingsService) { }

  private async catalog(): Promise<PLProduct[]> {
    const rows = await this.prisma.product.findMany({
      select: { id: true, title: true, brand: { select: { name: true } }, variants: { select: { id: true, price: true, isAvailable: true, size: true, diagonal: true, memory: { select: { name: true } }, color: { select: { name: true } }, simTypes: { select: { id: true, price: true, simType: { select: { name: true } } } } } } },
    });
    return rows.map(p => ({
      id: p.id, title: p.title, brand: p.brand?.name || '',
      variants: p.variants.map(v => {
        // «8/256 ГБ» в названии памяти — оперативная + встроенная; часы и очки хранят размер ремешка/посадку в size
        const mname = (v.memory?.name || '').trim(); // у аксессуаров и техники «память» бывает пробелом
        const m = /^(\d{1,2})\s*\/\s*(.+)$/.exec(mname);
        return { id: v.id, mem: m ? m[2].trim() : mname, ram: m ? m[1] : '', size: v.size || '', diag: v.diagonal || '', color: v.color?.name || '', price: v.price, available: v.isAvailable, sims: v.simTypes.map(x => ({ id: x.id, name: x.simType?.name || '', price: x.price })) };
      }),
    }));
  }

  // правила категорий: из настройки tg.rules, а пока их нет — по умолчанию
  private rulesOf(cfg: any): PLRule[] {
    const saved: PLRule[] = Array.isArray(cfg?.rules) && cfg.rules.length ? cfg.rules : [];
    if (!saved.length) {
      // before categories existed the colours / models / eSIM countries lived at the top of the setting: iPhone inherits them
      return DEFAULT_RULES.map(r => r.id !== 'iphone' ? { ...r } : {
        ...r, aliases: cfg?.aliases || r.aliases, models: cfg?.models ?? r.models, esim16: cfg?.esim16 ?? r.esim16, esim17: cfg?.esim17 ?? r.esim17,
      });
    }
    // категории, добавленные в новых версиях, подмешиваем, не трогая то, что поправили в админке
    const have = new Set(saved.map(r => r.id));
    const fb = saved.findIndex(r => r.fallback);
    const add = DEFAULT_RULES.filter(r => !have.has(r.id) && !r.fallback);
    // «Samsung Galaxy Watch» должен ловиться раньше «Samsung»: часы вставляем перед ним
    let list = saved.slice();
    add.forEach(r => {
      const at = r.id === 'gwatch' ? list.findIndex(x => x.id === 'samsung') : list.findIndex(x => x.fallback);
      list.splice(at < 0 ? list.length : at, 0, { ...r });
    });
    // у сохранённых категорий старой версии — недостающие флаги и строки из набора по умолчанию (то, что менеджер правил, остаётся)
    list = list.map(r => (r.v2 || 0) >= RULES_VERSION ? r : upgradeRule(r));
    return list;
  }

  // «Разобрать прайс»: что изменится, ничего не записывая
  @Post('parse')
  @Section('tg', 'Прайсы из Telegram')
  async parse(@Body() dto: ParseDto) {
    const cfg: any = (await this.settings.get('tg')) || {};
    const sources = dto.sources?.length ? dto.sources : [{ name: 'Прайс 1', text: dto.text || '' }];
    const products = await this.catalog();
    const { rows, multi } = parseSources(sources, products as any, { rules: this.rulesOf(dto.rules ? { rules: dto.rules } : cfg), markup: Number(dto.markup ?? cfg.markup) || 0 });
    const missing = missingVariants(rows, products as any);
    return { rows, multi, missing: (dto.missing ?? cfg.missing) === 'out' ? missing : [] };
  }

  // подсказки для страницы: что уже есть в .env, правила по умолчанию и сколько товаров в каждой категории
  @Get('rules')
  @Section('tg', 'Прайсы из Telegram')
  async rules() {
    const cfg: any = (await this.settings.get('tg')) || {};
    const rules = this.rulesOf(cfg);
    const products = await this.catalog();
    const keys = (r: PLRule) => String(r.match || '').split(',').map(norm).filter(Boolean);
    const counts: Record<string, { n: number; names: string[]; off: number }> = {};
    rules.forEach(r => { counts[r.id] = { n: 0, names: [], off: 0 }; });
    const fb = rules.find(r => r.fallback) || rules[rules.length - 1];
    products.forEach(p => {
      const n = ' ' + norm(p.title), n2 = n.replace(/^ (apple|samsung)\s+/, ' ');
      const r = rules.find(x => keys(x).some(k => n.indexOf(' ' + k) === 0 || n2.indexOf(' ' + k) === 0)) || fb;
      if (r) { counts[r.id].n++; counts[r.id].off += p.variants.filter(v => !v.available).length; if (counts[r.id].names.length < 4) counts[r.id].names.push(p.title); }
    });
    return { rules, defaults: DEFAULT_RULES, counts };
  }

  // «Вернуть в наличие все варианты категории»
  @Post('restock')
  @Section('tg', 'Прайсы из Telegram')
  @Audit('Варианты категории возвращены в наличие')
  async restock(@Body() dto: RestockDto) {
    const cfg: any = (await this.settings.get('tg')) || {};
    const rules = this.rulesOf(cfg);
    const rule = rules.find(r => r.id === dto.ruleId);
    if (!rule) throw new BadRequestException('Категория не найдена');
    const keys = (r: PLRule) => String(r.match || '').split(',').map(norm).filter(Boolean);
    const fb = rules.find(r => r.fallback) || rules[rules.length - 1];
    const products = await this.catalog();
    const ids = products.filter(p => {
      const n = ' ' + norm(p.title), n2 = n.replace(/^ (apple|samsung)\s+/, ' ');
      return (rules.find(x => keys(x).some(k => n.indexOf(' ' + k) === 0 || n2.indexOf(' ' + k) === 0)) || fb)?.id === rule.id;
    }).map(p => p.id);
    const r = await this.prisma.productVariant.updateMany({ where: { productId: { in: ids }, isAvailable: false }, data: { isAvailable: true } });
    return { restocked: r.count };
  }

  @Post('apply')
  @Section('tg', 'Прайсы из Telegram')
  @Audit('Применён прайс из Telegram')
  async apply(@Body() dto: ApplyDto) {
    let changed = 0;
    await this.prisma.$transaction(async (tx) => {
      for (const it of dto.items) {
        if (it.simId) await tx.productVariantSimType.update({ where: { id: it.simId }, data: { price: it.price } });
        else await tx.productVariant.update({ where: { id: it.variantId }, data: { price: it.price, isAvailable: true } });
        changed++;
      }
      if (dto.markOut?.length) await tx.productVariant.updateMany({ where: { id: { in: dto.markOut } }, data: { isAvailable: false } });
    }, { timeout: 60_000 });
    const cfg: any = (await this.settings.get('tg')) || {};
    await this.settings.set('tg', { ...cfg, log: [{ t: stamp(), s: `Обновлено цен: ${changed}${dto.markOut?.length ? `, снято с наличия: ${dto.markOut.length}` : ''}` }, ...(cfg.log || [])].slice(0, 30) });
    return { changed, markedOut: dto.markOut?.length || 0 };
  }
}
