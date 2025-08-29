import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto, UpdateProductDto } from './dtos/product.dto';
import { CategoryService } from '../category/category.service';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly categoryService: CategoryService,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    // Verify that the category exists
    await this.categoryService.findOne(createProductDto.categoryId);

    // Calculate discount percentage if discountedPrice is provided but discountPercentage is not
    if (
      createProductDto.discountedPrice &&
      createProductDto.price &&
      !createProductDto.discountPercentage
    ) {
      const discountAmount =
        createProductDto.price - createProductDto.discountedPrice;
      createProductDto.discountPercentage = Math.round(
        (discountAmount / createProductDto.price) * 100,
      );
    }

    // Create the product
    const product = this.productRepository.create(createProductDto);
    return this.productRepository.save(product);
  }

  async findAll(options?: {
    categoryId?: string;
    isFeatured?: boolean;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    limit?: number;
    offset?: number;
  }): Promise<{ products: Product[]; total: number }> {
    const queryBuilder = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category');

    // Apply filters
    if (options?.categoryId) {
      queryBuilder.andWhere('product.categoryId = :categoryId', {
        categoryId: options.categoryId,
      });
    }

    if (options?.isFeatured !== undefined) {
      queryBuilder.andWhere('product.isFeatured = :isFeatured', {
        isFeatured: options.isFeatured,
      });
    }

    if (options?.search) {
      queryBuilder.andWhere(
        '(product.name ILIKE :search OR product.description ILIKE :search)',
        { search: `%${options.search}%` },
      );
    }

    if (options?.minPrice !== undefined) {
      queryBuilder.andWhere('product.price >= :minPrice', {
        minPrice: options.minPrice,
      });
    }

    if (options?.maxPrice !== undefined) {
      queryBuilder.andWhere('product.price <= :maxPrice', {
        maxPrice: options.maxPrice,
      });
    }

    // Count total results
    const total = await queryBuilder.getCount();

    // Apply pagination
    if (options?.limit) {
      queryBuilder.take(options.limit);
    }

    if (options?.offset) {
      queryBuilder.skip(options.offset);
    }

    // Get the results
    const products = await queryBuilder.getMany();

    return { products, total };
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    const product = await this.findOne(id);

    // Verify that the category exists if categoryId is provided
    if (updateProductDto.categoryId) {
      await this.categoryService.findOne(updateProductDto.categoryId);
    }

    // Calculate discount percentage if discountedPrice is updated but discountPercentage is not
    if (
      updateProductDto.discountedPrice &&
      !updateProductDto.discountPercentage
    ) {
      const price = updateProductDto.price || product.price;
      const discountAmount = price - updateProductDto.discountedPrice;
      updateProductDto.discountPercentage = Math.round(
        (discountAmount / price) * 100,
      );
    }

    // Update the product
    Object.assign(product, updateProductDto);
    return this.productRepository.save(product);
  }

  async remove(id: string): Promise<void> {
    const product = await this.findOne(id);
    await this.productRepository.remove(product);
  }

  async updateStock(id: string, quantity: number): Promise<Product> {
    const product = await this.findOne(id);

    if (product.stockQuantity + quantity < 0) {
      throw new BadRequestException(
        `Not enough stock for product with ID ${id}. Current stock: ${product.stockQuantity}`,
      );
    }

    product.stockQuantity += quantity;
    return this.productRepository.save(product);
  }

  async getFeaturedProducts(limit: number = 10): Promise<Product[]> {
    return this.productRepository.find({
      where: { isFeatured: true, isActive: true },
      take: limit,
      relations: ['category'],
    });
  }

  async getRelatedProducts(
    productId: string,
    limit: number = 4,
  ): Promise<Product[]> {
    const product = await this.findOne(productId);

    return this.productRepository.find({
      where: {
        categoryId: product.categoryId,
        id: { $ne: productId } as any, // Not equal to the current product
        isActive: true,
      },
      take: limit,
      relations: ['category'],
    });
  }
}
