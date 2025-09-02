import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SubscriptionPlanService } from './services/subscription-plan.service';
import { CreateSubscriptionPlanDto, UpdateSubscriptionPlanDto } from './dtos';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { USER_ROLE } from '../auth/enum/role.enum';
import { SubscriptionFrequency } from './enum/subscription-frequency.enum';
import { SubscriptionPlanType } from './enum/subscription-plan-type.enum';
import {
  ApiCreateSubscriptionPlan,
  ApiGetAllSubscriptionPlans,
  ApiGetSubscriptionPlanById,
  ApiUpdateSubscriptionPlan,
  ApiDeleteSubscriptionPlan,
} from './swagger/subscription.swagger';

@ApiBearerAuth()
@ApiTags('subscription-plans')
@Controller('subscription-plans')
export class SubscriptionPlanController {
  constructor(
    private readonly subscriptionPlanService: SubscriptionPlanService,
  ) {}

  @Post()
  @Roles(USER_ROLE.ADMIN)
  @ApiCreateSubscriptionPlan()
  create(@Body() createSubscriptionPlanDto: CreateSubscriptionPlanDto) {
    return this.subscriptionPlanService.create(createSubscriptionPlanDto);
  }

  @Get()
  @ApiGetAllSubscriptionPlans()
  findAll(
    @Query('planType') planType?: SubscriptionPlanType,
    @Query('frequency') frequency?: SubscriptionFrequency,
    @Query('isActive') isActive?: boolean,
    @Query('isFeatured') isFeatured?: boolean,
  ) {
    return this.subscriptionPlanService.findAll({
      planType,
      frequency,
      isActive,
      isFeatured,
    });
  }

  @Get('featured')
  @ApiGetAllSubscriptionPlans()
  findFeatured() {
    return this.subscriptionPlanService.findFeaturedPlans();
  }

  @Get('by-type/:planType')
  @ApiGetAllSubscriptionPlans()
  findByType(@Param('planType') planType: SubscriptionPlanType) {
    return this.subscriptionPlanService.findByType(planType);
  }

  @Get('by-frequency/:frequency')
  @ApiGetAllSubscriptionPlans()
  findByFrequency(@Param('frequency') frequency: SubscriptionFrequency) {
    return this.subscriptionPlanService.findByFrequency(frequency);
  }

  @Get(':id')
  @ApiGetSubscriptionPlanById()
  findOne(@Param('id') id: string) {
    return this.subscriptionPlanService.findOne(id);
  }

  @Patch(':id')
  @Roles(USER_ROLE.ADMIN)
  @ApiUpdateSubscriptionPlan()
  update(
    @Param('id') id: string,
    @Body() updateSubscriptionPlanDto: UpdateSubscriptionPlanDto,
  ) {
    return this.subscriptionPlanService.update(id, updateSubscriptionPlanDto);
  }

  @Delete(':id')
  @Roles(USER_ROLE.ADMIN)
  @ApiDeleteSubscriptionPlan()
  remove(@Param('id') id: string) {
    return this.subscriptionPlanService.remove(id);
  }
}
