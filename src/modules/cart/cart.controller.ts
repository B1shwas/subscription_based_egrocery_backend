import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto, RemoveFromCartDto, UpdateCartItemDto } from './dtos';
import { GetUser } from 'src/common/decorators/user.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Cart } from './entities/cart.entity';
import {
  ApiAddToCart,
  ApiClearCart,
  ApiGetCart,
  ApiRemoveFromCart,
  ApiUpdateCartItem,
} from './swagger/cart.swagger';

@ApiBearerAuth()
@ApiTags('Cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @ApiGetCart()
  @Get()
  async getCart(@GetUser('id') user: string): Promise<Cart> {
    return this.cartService.getCart(user);
  }

  @ApiAddToCart()
  @Post()
  async addToCart(
    @GetUser('id') user: string,
    @Body() addToCartDto: AddToCartDto,
  ): Promise<Cart> {
    return this.cartService.addToCart(user, addToCartDto);
  }

  @ApiUpdateCartItem()
  @Put('item')
  async updateCartItem(
    @GetUser('id') user: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ): Promise<Cart> {
    return this.cartService.updateCartItem(user, updateCartItemDto);
  }

  @ApiRemoveFromCart()
  @Delete('item/:id')
  async removeFromCart(
    @GetUser('id') user: string,
    @Param('id') cartItemId: string,
  ): Promise<Cart> {
    return this.cartService.removeFromCart(user, cartItemId);
  }

  @ApiClearCart()
  @Delete()
  async clearCart(@GetUser('id') user: string): Promise<Cart> {
    return this.cartService.clearCart(user);
  }
}
