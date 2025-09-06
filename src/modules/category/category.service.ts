import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto, UpdateCategoryDto } from './dtos/category.dto';
import { deleteFile } from 'src/common/utils/file.util';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    try {
      // it checks the duplicate category name
      const existingCategory = await this.categoryRepository.findOne({
        where: { name: createCategoryDto.name },
      });

      if (existingCategory) {
        throw new ConflictException(
          `Category with name ${createCategoryDto.name} already exists`,
        );
      }

      // now we check if the parent category exists
      if (createCategoryDto.parentId) {
        const parentCategory = await this.categoryRepository.findOne({
          where: { id: createCategoryDto.parentId },
        });

        if (!parentCategory) {
          throw new NotFoundException(
            `Parent category with ID ${createCategoryDto.parentId} not found`,
          );
        }
      }

      const category = this.categoryRepository.create(createCategoryDto);
      return this.categoryRepository.save(category);
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new Error(`Failed to create category: ${error.message}`);
    }
  }

  async findAll(): Promise<Category[]> {
    return this.categoryRepository.find({
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['products'],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async update(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOne(id);

    // checking if the name we are updating is already in the db or not
    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      const existingCategory = await this.categoryRepository.findOne({
        where: { name: updateCategoryDto.name },
      });

      if (existingCategory) {
        throw new ConflictException(
          `Category with name ${updateCategoryDto.name} already exists`,
        );
      }
    }

    // here , we also need to check if the parent category exists or not if we are updating the parentId
    if (
      updateCategoryDto.parentId &&
      updateCategoryDto.parentId !== category.parentId
    ) {
      // we avoid parent id as self reference
      if (updateCategoryDto.parentId === id) {
        throw new ConflictException('Category cannot be its own parent');
      }

      const parentCategory = await this.categoryRepository.findOne({
        where: { id: updateCategoryDto.parentId },
      });

      if (!parentCategory) {
        throw new NotFoundException(
          `Parent category with ID ${updateCategoryDto.parentId} not found`,
        );
      }
    }

    // If updating imageUrl and there's an existing image, delete the old one
    if (
      updateCategoryDto.imageUrl &&
      category.imageUrl &&
      updateCategoryDto.imageUrl !== category.imageUrl
    ) {
      await deleteFile(category.imageUrl);
    }

    // Update the category
    Object.assign(category, updateCategoryDto);
    return this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);

    // we check if the category has any products
    if (category.products && category.products.length > 0) {
      throw new ConflictException(
        `Cannot delete category with ID ${id} because it has associated products`,
      );
    }

    // Delete the associated image file if it exists
    if (category.imageUrl) {
      await deleteFile(category.imageUrl);
    }

    await this.categoryRepository.remove(category);
  }

  async findSubcategories(parentId: string): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { parentId },
      order: { name: 'ASC' },
    });
  }

  async findRootCategories(): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { parentId: null as any },
      order: { name: 'ASC' },
    });
  }

  async removeImage(id: string): Promise<Category> {
    const category = await this.findOne(id);

    if (!category.imageUrl) {
      return category;
    }

    // Delete the image file
    await deleteFile(category.imageUrl);

    // Update the category to remove the imageUrl
    return this.update(id, { imageUrl: undefined });
  }
}
