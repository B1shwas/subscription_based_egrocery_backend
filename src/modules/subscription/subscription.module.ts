import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionPlanController } from './subscription-plan.controller';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionPlanService } from './services/subscription-plan.service';
import { SubscriptionService } from './services/subscription.service';
import { SubscriptionPlan } from './entities/subscription-plan.entity';
import { SubscriptionPlanItem } from './entities/subscription-plan-item.entity';
import { Subscription } from './entities/subscription.entity';
import { SubscriptionItem } from './entities/subscription-item.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SubscriptionPlan,
      SubscriptionPlanItem,
      Subscription,
      SubscriptionItem,
    ]),
  ],
  controllers: [SubscriptionPlanController, SubscriptionController],
  providers: [SubscriptionPlanService, SubscriptionService],
  exports: [SubscriptionPlanService, SubscriptionService],
})
export class SubscriptionModule {}
