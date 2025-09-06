import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CategoryService } from './category.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dtos/category.dto';
import { Roles } from 'src/common/decorators/roles.decorator';
import { USER_ROLE } from 'src/modules/auth/enum/role.enum';
import { multerOptions } from 'src/common/configs/multer.config';
import {
  ApiCreateCategory,
  ApiDeleteCategory,
  ApiGetAllCategories,
  ApiGetCategory,
  ApiGetRootCategories,
  ApiGetSubcategories,
  ApiUpdateCategory,
  ApiUploadCategoryImage,
  ApiRemoveCategoryImage,
} from './swagger/category.swagger';
import { Public } from 'src/common/decorators/public.decorator';

@ApiBearerAuth()
@ApiTags('Categories')
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @ApiCreateCategory()
  @Post()
  @Roles(USER_ROLE.ADMIN)
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @ApiGetAllCategories()
  @Public()
  @Get()
  findAll() {
    return this.categoryService.findAll();
  }

  @ApiGetCategory()
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }

  @ApiUpdateCategory()
  @Patch(':id')
  @Roles(USER_ROLE.ADMIN)
  update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(id, updateCategoryDto);
  }

  @ApiDeleteCategory()
  @Delete(':id')
  @Roles(USER_ROLE.ADMIN)
  remove(@Param('id') id: string) {
    return this.categoryService.remove(id);
  }

  @ApiGetSubcategories()
  @Public()
  @Get(':id/subcategories')
  findSubcategories(@Param('id') id: string) {
    return this.categoryService.findSubcategories(id);
  }

  @ApiGetRootCategories()
  @Public()
  @Get('root/all')
  findRootCategories() {
    return this.categoryService.findRootCategories();
  }

  @ApiUploadCategoryImage()
  @Post(':id/upload-image')
  @Roles(USER_ROLE.ADMIN)
  @UseInterceptors(FileInterceptor('file', multerOptions('category-images')))
  async uploadImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const category = await this.categoryService.findOne(id);
    const imageUrl = `/uploads/category-images/${file.filename}`;

    return this.categoryService.update(id, { imageUrl });
  }

  @ApiRemoveCategoryImage()
  @Delete(':id/image')
  @Roles(USER_ROLE.ADMIN)
  async removeImage(@Param('id') id: string) {
    return this.categoryService.removeImage(id);
  }
}
