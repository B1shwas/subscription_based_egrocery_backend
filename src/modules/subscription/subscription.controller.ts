import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionService } from './services/subscription.service';
import { SubscribeToePlanDto, UpdateSubscriptionDto } from './dtos';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { GetUser } from '../../common/decorators/user.decorator';
import { USER_ROLE } from '../auth/enum/role.enum';
import { SubscriptionStatus } from './enum/subscription-status.enum';
import {
  ApiSubscribeToPlan,
  ApiGetMySubscriptions,
  ApiGetSubscriptionById,
  ApiUpdateSubscription,
  ApiCancelSubscription,
  ApiPauseSubscription,
  ApiResumeSubscription,
} from './swagger/subscription.swagger';

@ApiTags('subscriptions')
@Controller('subscriptions')
@ApiBearerAuth()
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Post()
  @ApiSubscribeToPlan()
  subscribe(
    @GetUser('id') userId: string,
    @Body() subscribeDto: SubscribeToePlanDto,
  ) {
    return this.subscriptionService.subscribe(userId, subscribeDto);
  }

  @Get('my')
  @ApiGetMySubscriptions()
  getMySubscriptions(
    @GetUser('id') userId: string,
    @Query('status') status?: SubscriptionStatus,
  ) {
    return this.subscriptionService.findByUser(userId, { status });
  }

  @Get('stats')
  @Roles(USER_ROLE.ADMIN)
  getSubscriptionStats() {
    return this.subscriptionService.getSubscriptionStats();
  }

  @Get('all')
  @Roles(USER_ROLE.ADMIN)
  getAllSubscriptions(
    @Query('status') status?: SubscriptionStatus,
    @Query('userId') userId?: string,
  ) {
    return this.subscriptionService.findAll({ status, userId });
  }

  @Get(':id')
  @ApiGetSubscriptionById()
  getSubscription(
    @Param('id') id: string,
    @GetUser('id') userId: string,
    @GetUser('role') userRole: USER_ROLE,
  ) {
    // Admin can access any subscription, users can only access their own
    const accessUserId = userRole === USER_ROLE.ADMIN ? undefined : userId;
    return this.subscriptionService.findOne(id, accessUserId);
  }

  @Patch(':id')
  @ApiUpdateSubscription()
  updateSubscription(
    @Param('id') id: string,
    @GetUser('id') userId: string,
    @Body() updateSubscriptionDto: UpdateSubscriptionDto,
  ) {
    return this.subscriptionService.update(id, userId, updateSubscriptionDto);
  }

  @Post(':id/cancel')
  @ApiCancelSubscription()
  cancelSubscription(@Param('id') id: string, @GetUser('id') userId: string) {
    return this.subscriptionService.cancel(id, userId);
  }

  @Post(':id/pause')
  @ApiPauseSubscription()
  pauseSubscription(
    @Param('id') id: string,
    @GetUser('id') userId: string,
    @Body('pausedUntil') pausedUntil?: string,
  ) {
    const pauseDate = pausedUntil ? new Date(pausedUntil) : undefined;
    return this.subscriptionService.pause(id, userId, pauseDate);
  }

  @Post(':id/resume')
  @ApiResumeSubscription()
  resumeSubscription(@Param('id') id: string, @GetUser('id') userId: string) {
    return this.subscriptionService.resume(id, userId);
  }
}
