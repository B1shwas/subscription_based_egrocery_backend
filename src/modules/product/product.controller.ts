import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto } from './dtos/product.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { USER_ROLE } from 'src/modules/auth/enum/role.enum';
import { multerOptions } from 'src/common/configs/multer.config';
import { Public } from 'src/common/decorators/public.decorator';
import {
  ApiCreateProduct,
  ApiDeleteProduct,
  ApiGetAllProducts,
  ApiGetFeaturedProducts,
  ApiGetProduct,
  ApiGetRelatedProducts,
  ApiUpdateProduct,
  ApiUpdateProductStock,
  ApiUploadProductImages,
} from './swagger/product.swagger';

@ApiBearerAuth()
@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @ApiCreateProduct()
  @Post()
  @Roles(USER_ROLE.ADMIN)
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @ApiGetAllProducts()
  @Public()
  @Get()
  findAll(
    @Query('categoryId') categoryId?: string,
    @Query('isFeatured') isFeatured?: boolean,
    @Query('search') search?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return this.productService.findAll({
      categoryId,
      isFeatured,
      search,
      minPrice,
      maxPrice,
      limit,
      offset,
    });
  }

  @ApiGetProduct()
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  @ApiUpdateProduct()
  @Patch(':id')
  @Roles(USER_ROLE.ADMIN)
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(id, updateProductDto);
  }

  @ApiDeleteProduct()
  @Delete(':id')
  @Roles(USER_ROLE.ADMIN)
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }

  @ApiGetFeaturedProducts()
  @Public()
  @Get('featured/all')
  getFeaturedProducts(@Query('limit') limit?: number) {
    return this.productService.getFeaturedProducts(limit);
  }

  @ApiGetRelatedProducts()
  @Public()
  @Get(':id/related')
  getRelatedProducts(@Param('id') id: string, @Query('limit') limit?: number) {
    return this.productService.getRelatedProducts(id, limit);
  }

  @ApiUpdateProductStock()
  @Patch(':id/stock')
  @Roles(USER_ROLE.ADMIN)
  updateStock(@Param('id') id: string, @Body('quantity') quantity: number) {
    return this.productService.updateStock(id, quantity);
  }

  @ApiUploadProductImages()
  @Post(':id/upload-images')
  @Roles(USER_ROLE.ADMIN)
  @UseInterceptors(
    FilesInterceptor('files', 10, multerOptions('product-images')),
  )
  async uploadImages(
    @Param('id') id: string,
    @UploadedFiles() files: Array<Express.Multer.File>,
    @Body('isThumbnail') isThumbnail?: boolean,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    const product = await this.productService.findOne(id);
    const imageUrls = files.map(
      (file) => `/uploads/product-images/${file.filename}`,
    );

    const updateData: UpdateProductDto = {
      imageUrls: [...(product.imageUrls || []), ...imageUrls],
    };

    // Set the first uploaded image as thumbnail if requested
    if (isThumbnail && !product.thumbnailUrl) {
      updateData.thumbnailUrl = imageUrls[0];
    }

    return this.productService.update(id, updateData);
  }
}
