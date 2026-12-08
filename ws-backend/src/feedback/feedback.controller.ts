import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuditInterceptor } from 'src/staff/audit.interceptor';
import { Section } from 'src/staff/staff.decorators';
import { StaffGuard } from 'src/staff/staff.guard';
import { ModerateDto, QuestionDto, ReviewDto, WatchDto, WatchPatchDto } from './feedback.dto';
import { FeedbackService } from './feedback.service';
import { clientIp } from 'src/common/client-ip';
import { PublicInputGuard } from 'src/common/public-input';
import { RateLimit, RateLimitGuard } from 'src/common/rate-limit';

const ipOf = (req: any) => clientIp(req);

@Controller('review')
export class ReviewController {
  constructor(private f: FeedbackService) { }

  @Get() published(@Query('slug') slug?: string, @Query('limit') limit?: string) { return this.f.publishedReviews(slug, +limit || 20); }
  @Post() @UseGuards(PublicInputGuard, RateLimitGuard) @RateLimit({ name: 'review-ip', limit: 3, windowSec: 600, by: 'ip' })
  create(@Body() dto: ReviewDto, @Req() req: any) { return this.f.createReview(dto, ipOf(req)); }

  @Get('admin/all') @UseGuards(StaffGuard) @Section('reviews', 'Отзывы и вопросы')
  all(@Query('status') status?: string) { return this.f.reviews(status); }

  @Patch(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('reviews', 'Отзывы и вопросы')
  moderate(@Param('id') id: string, @Body() dto: ModerateDto) { return this.f.moderateReview(id, dto); }

  @Delete(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('reviews', 'Отзывы и вопросы')
  remove(@Param('id') id: string) { return this.f.removeReview(id); }
}

@Controller('question')
export class QuestionController {
  constructor(private f: FeedbackService) { }

  @Get() published(@Query('slug') slug?: string, @Query('limit') limit?: string) { return this.f.publishedQuestions(slug, +limit || 20); }
  @Post() @UseGuards(PublicInputGuard, RateLimitGuard) @RateLimit({ name: 'question-ip', limit: 3, windowSec: 600, by: 'ip' })
  create(@Body() dto: QuestionDto, @Req() req: any) { return this.f.createQuestion(dto, ipOf(req)); }

  @Get('admin/all') @UseGuards(StaffGuard) @Section('reviews', 'Отзывы и вопросы')
  all(@Query('status') status?: string) { return this.f.questions(status); }

  @Patch(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('reviews', 'Отзывы и вопросы')
  moderate(@Param('id') id: string, @Body() dto: ModerateDto) { return this.f.moderateQuestion(id, dto); }

  @Delete(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('reviews', 'Отзывы и вопросы')
  remove(@Param('id') id: string) { return this.f.removeQuestion(id); }
}

@Controller('watch')
export class WatchController {
  constructor(private f: FeedbackService) { }

  @Post() @UseGuards(PublicInputGuard, RateLimitGuard) @RateLimit({ name: 'watch-ip', limit: 10, windowSec: 600, by: 'ip' })
  create(@Body() dto: WatchDto, @Req() req: any) { return this.f.createWatch(dto, ipOf(req)); }

  @Get() @UseGuards(StaffGuard) @Section('watch', 'Ждут товар')
  list(@Query('done') done?: string) { return this.f.watches(done); }

  @Patch(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('watch', 'Ждут товар')
  done(@Param('id') id: string, @Body() dto: WatchPatchDto) { return this.f.setWatchDone(id, dto.done); }

  @Delete(':id') @UseGuards(StaffGuard) @UseInterceptors(AuditInterceptor) @Section('watch', 'Ждут товар')
  remove(@Param('id') id: string) { return this.f.removeWatch(id); }
}
