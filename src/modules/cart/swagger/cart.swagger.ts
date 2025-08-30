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
import { CART_ITEM_ID } from 'src/common/constants/constant';

export function ApiGetCart() {
  return applyDecorators(
    ApiOperation({ summary: 'Get user cart' }),
    ApiOk('Cart retrieved successfully'),
    ApiNotFoundError('Cart not found'),
    ApiInternalServerError(),
  );
}

export function ApiAddToCart() {
  return applyDecorators(
    ApiOperation({ summary: 'Add item to cart' }),
    ApiCreated('Item added to cart successfully'),
    ApiBadRequestError('Invalid product or insufficient stock'),
    ApiInternalServerError(),
  );
}

export function ApiUpdateCartItem() {
  return applyDecorators(
    ApiOperation({ summary: 'Update cart item quantity' }),
    ApiOk('Cart item updated successfully'),
    ApiBadRequestError('Invalid quantity or insufficient stock'),
    ApiForbidden('No permission to update this cart item'),
    ApiNotFoundError('Cart item not found'),
    ApiInternalServerError(),
  );
}

export function ApiRemoveFromCart() {
  return applyDecorators(
    ApiOperation({ summary: 'Remove item from cart' }),
    ApiParam({
      name: 'id',
      type: String,
      description: 'Cart Item ID',
      example: CART_ITEM_ID,
    }),
    ApiOk('Item removed from cart successfully'),
    ApiForbidden('No permission to remove this cart item'),
    ApiNotFoundError('Cart item not found'),
    ApiInternalServerError(),
  );
}

export function ApiClearCart() {
  return applyDecorators(
    ApiOperation({ summary: 'Clear user cart' }),
    ApiOk('Cart cleared successfully'),
    ApiInternalServerError(),
  );
}
