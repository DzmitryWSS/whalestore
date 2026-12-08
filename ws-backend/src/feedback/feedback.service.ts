import { BadRequestException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { LeadService } from 'src/lead/lead.service';
import { ModerateDto, QuestionDto, ReviewDto, WatchDto } from './feedback.dto';

@Injectable()
export class FeedbackService {
  private hits = new Map<string, number[]>();

  constructor(private prisma: PrismaService, private leads: LeadService) { }

  private limit(ip: string, max = 6) {
    const now = Date.now();
    const list = (this.hits.get(ip) || []).filter(t => now - t < 60_000);
    if (list.length >= max) throw new HttpException('Слишком часто, попробуйте через минуту', HttpStatus.TOO_MANY_REQUESTS);
    list.push(now);
    this.hits.set(ip, list);
  }

  // a review or a question is left on a product page: the product must exist, its name is taken from the database
  // (hand-made requests used to send any «Товар» text straight to the managers)
  private async product(slug?: string) {
    const clean = String(slug || '').split('?')[0].trim();
    const p = clean ? await this.prisma.product.findUnique({ where: { slug: clean }, select: { slug: true, title: true } }) : null;
    if (!p) throw new BadRequestException('Товар не найден');
    return p;
  }

  // ---------- отзывы ----------
  async createReview(dto: ReviewDto, ip: string) {
    if (dto.website) return { ok: true };
    this.limit(`rv:${ip}`);
    const p = await this.product(dto.productSlug);
    await this.prisma.review.create({ data: { productName: p.title, productSlug: p.slug, author: dto.author, rating: dto.rating, text: dto.text } });
    return { ok: true, message: 'Спасибо! Отзыв появится после проверки.' };
  }

  publishedReviews(slug?: string, take = 20) {
    return this.prisma.review.findMany({ where: { status: 'PUBLISHED', ...(slug ? { productSlug: slug } : {}) }, orderBy: { createdAt: 'desc' }, take: Math.min(take, 100) });
  }

  reviews(status?: string) {
    return this.prisma.review.findMany({ where: status ? { status: status as any } : {}, orderBy: { createdAt: 'desc' }, take: 300 });
  }

  moderateReview(id: string, dto: ModerateDto) {
    return this.prisma.review.update({ where: { id }, data: { status: dto.status, reply: dto.reply } });
  }

  removeReview(id: string) {
    return this.prisma.review.delete({ where: { id } }).then(() => ({ ok: true }));
  }

  // ---------- вопросы ----------
  async createQuestion(dto: QuestionDto, ip: string) {
    if (dto.website) return { ok: true };
    this.limit(`qa:${ip}`);
    const p = await this.product(dto.productSlug);
    await this.prisma.question.create({ data: { productName: p.title, productSlug: p.slug, question: dto.question } });
    // менеджерам в Telegram — как заявка «Вопрос о товаре»
    await this.leads.create({ type: 'QA', name: dto.name, phone: dto.phone, consent: !!dto.phone, rows: [{ k: 'Товар', v: p.title }, { k: 'Страница', v: `/product/${p.slug}` }, { k: 'Вопрос', v: dto.question }, ...(dto.name ? [{ k: 'Имя', v: dto.name }] : []), ...(dto.phone ? [{ k: 'Телефон', v: dto.phone }] : [])] } as any, ip).catch(() => undefined);
    return { ok: true, message: 'Спасибо! Ответим в ближайшее время.' };
  }

  publishedQuestions(slug?: string, take = 20) {
    return this.prisma.question.findMany({ where: { status: 'PUBLISHED', ...(slug ? { productSlug: slug } : {}) }, orderBy: { createdAt: 'desc' }, take: Math.min(take, 100) });
  }

  questions(status?: string) {
    return this.prisma.question.findMany({ where: status ? { status: status as any } : {}, orderBy: { createdAt: 'desc' }, take: 300 });
  }

  moderateQuestion(id: string, dto: ModerateDto) {
    return this.prisma.question.update({ where: { id }, data: { status: dto.status, answer: dto.answer } });
  }

  removeQuestion(id: string) {
    return this.prisma.question.delete({ where: { id } }).then(() => ({ ok: true }));
  }

  // ---------- «ждут товар / снижение цены» ----------
  async createWatch(dto: WatchDto, ip: string) {
    if (dto.website) return { ok: true };
    this.limit(`wt:${ip}`);
    const dup = await this.prisma.watchSub.findFirst({ where: { kind: dto.kind, productName: dto.productName, variant: dto.variant || '', phone: dto.phone, done: false } });
    if (!dup) {
      await this.prisma.watchSub.create({ data: { kind: dto.kind, productName: dto.productName, productSlug: dto.productSlug || null, variant: dto.variant || '', phone: dto.phone } });
    }
    return { ok: true, message: dto.kind === 'STOCK' ? 'Сообщим, когда товар появится' : 'Сообщим, когда цена снизится' };
  }

  watches(done?: string) {
    return this.prisma.watchSub.findMany({ where: done === undefined ? {} : { done: done === 'true' }, orderBy: { createdAt: 'desc' }, take: 500 });
  }

  setWatchDone(id: string, done: boolean) {
    return this.prisma.watchSub.update({ where: { id }, data: { done } });
  }

  removeWatch(id: string) {
    return this.prisma.watchSub.delete({ where: { id } }).then(() => ({ ok: true }));
  }
}
