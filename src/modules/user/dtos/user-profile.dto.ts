import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { GENDER } from '../entities/user-profile.entity';

export class CreateUserProfileDto {
  @ApiProperty({
    example: 'John Doe',
    description: 'Full name of the user',
  })
  @IsString()
  @MaxLength(255)
  fullName: string;

  @ApiProperty({
    example: GENDER.MALE,
    enum: GENDER,
    description: 'Gender of the user',
    required: false,
  })
  @IsEnum(GENDER)
  @IsOptional()
  gender?: GENDER;

  @ApiProperty({
    example: '1990-01-01',
    description: 'Date of birth',
    required: false,
  })
  @IsDate()
  @IsOptional()
  dateOfBirth?: Date;

  @ApiProperty({
    example: 'en',
    description: 'Preferred language',
    required: false,
  })
  @IsString()
  @MaxLength(10)
  @IsOptional()
  preferredLanguage?: string;

  @ApiProperty({
    example: 'I am a software developer...',
    description: 'Short bio',
    required: false,
  })
  @IsString()
  @MaxLength(255)
  @IsOptional()
  bio?: string;

  @ApiProperty({
    example: '+1234567890',
    description: 'Phone number',
    required: false,
  })
  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @ApiProperty({
    example: true,
    description: 'Newsletter subscription status',
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  newsletterSubscribed?: boolean;
}

export class UpdateUserProfileDto extends PartialType(CreateUserProfileDto) {}
