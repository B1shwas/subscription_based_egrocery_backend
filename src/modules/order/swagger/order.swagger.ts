import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiParam } from '@nestjs/swagger';
import {
  ApiBadRequestError,
  ApiCreated,
  ApiForbidden,
  ApiInternalServerError,
  ApiNotFoundError,
  ApiOk,
} from 'src/documentation/swagger.helper';
import { ORDER_ID } from 'src/common/constants/constant';

export function ApiPlaceOrder() {
  return applyDecorators(
    ApiOperation({ summary: 'Place an order (from cart or direct items)' }),
    ApiCreated('Order placed successfully'),
    ApiBadRequestError('Invalid items or stock issues'),
    ApiInternalServerError(),
  );
}

export function ApiGetMyOrders() {
  return applyDecorators(
    ApiOperation({ summary: 'Get my orders' }),
    ApiOk('Orders retrieved successfully'),
    ApiInternalServerError(),
  );
}

export function ApiGetOrder() {
  return applyDecorators(
    ApiOperation({ summary: 'Get order by id' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Order ID',
      example: ORDER_ID,
    }),
    ApiOk('Order retrieved successfully'),
    ApiForbidden('No permission to view this order'),
    ApiNotFoundError('Order not found'),
    ApiInternalServerError(),
  );
}

export function ApiUpdateOrderStatus() {
  return applyDecorators(
    ApiOperation({ summary: 'Update order status (admin)' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Order ID',
      example: ORDER_ID,
    }),
    ApiOk('Order status updated successfully'),
    ApiBadRequestError('Invalid status'),
    ApiNotFoundError('Order not found'),
    ApiInternalServerError(),
  );
}

export function ApiGetAllOrdersAdmin() {
  return applyDecorators(
    ApiOperation({ summary: 'Get all orders with filters (admin only)' }),
    ApiOk('Orders retrieved successfully'),
    ApiForbidden('Admin access required'),
    ApiInternalServerError(),
  );
}
