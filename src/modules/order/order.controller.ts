import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OrderService } from './order.service';
import {
  CreateOrderDto,
  UpdateOrderStatusDto,
  GetOrdersQueryDto,
} from './dtos/order.dto';
import { GetUser } from 'src/common/decorators/user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { USER_ROLE } from '../auth/enum/role.enum';
import {
  ApiGetMyOrders,
  ApiGetOrder,
  ApiPlaceOrder,
  ApiUpdateOrderStatus,
  ApiGetAllOrdersAdmin,
} from './swagger/order.swagger';

@ApiBearerAuth()
@ApiTags('Orders')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @ApiPlaceOrder()
  @Post()
  placeOrder(@GetUser('id') userId: string, @Body() dto: CreateOrderDto) {
    return this.orderService.placeOrder(userId, dto);
  }

  @ApiGetMyOrders()
  @Get('me')
  myOrders(@GetUser('id') userId: string, @Query() query: GetOrdersQueryDto) {
    return this.orderService.myOrders(
      userId,
      query.page,
      query.limit,
      query.status,
    );
  }

  @ApiGetAllOrdersAdmin()
  @Get('admin/all')
  @Roles(USER_ROLE.ADMIN)
  getAllOrdersAdmin(@Query() query: GetOrdersQueryDto) {
    return this.orderService.getAllOrdersAdmin(
      query.page,
      query.limit,
      query.status,
      query.userId,
      query.startDate ? new Date(query.startDate) : undefined,
      query.endDate ? new Date(query.endDate) : undefined,
    );
  }

  @ApiGetOrder()
  @Get(':id')
  getOrder(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.orderService.findOne(id, userId);
  }

  @ApiUpdateOrderStatus()
  @Patch(':id/status')
  @Roles(USER_ROLE.ADMIN)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.orderService.updateStatusAdmin(id, dto);
  }
}
