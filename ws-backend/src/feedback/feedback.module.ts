import { Module } from '@nestjs/common';
import { LeadModule } from 'src/lead/lead.module';
import { QuestionController, ReviewController, WatchController } from './feedback.controller';
import { FeedbackService } from './feedback.service';

@Module({
  imports: [LeadModule],
  controllers: [ReviewController, QuestionController, WatchController],
  providers: [FeedbackService],
})
export class FeedbackModule { }
