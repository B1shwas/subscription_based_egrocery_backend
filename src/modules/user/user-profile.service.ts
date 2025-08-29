import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserProfile } from './entities/user-profile.entity';
import {
  CreateUserProfileDto,
  UpdateUserProfileDto,
} from './dtos/user-profile.dto';
import { User } from './entities/user.entity';
import { join } from 'path';
import { unlink } from 'fs';

@Injectable()
export class UserProfileService {
  constructor(
    @InjectRepository(UserProfile)
    private readonly userProfileRepository: Repository<UserProfile>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(
    userId: string,
    createUserProfileDto: CreateUserProfileDto,
  ): Promise<UserProfile> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Create profile
    const profile = this.userProfileRepository.create({
      ...createUserProfileDto,
      userId,
    });

    return this.userProfileRepository.save(profile);
  }

  async findOne(userId: string): Promise<UserProfile> {
    const profile = await this.userProfileRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException(
        `Profile for user with ID ${userId} not found`,
      );
    }

    return profile;
  }

  async update(
    userId: string,
    updateUserProfileDto: UpdateUserProfileDto,
  ): Promise<UserProfile> {
    const profile = await this.findOne(userId);
    const updatedProfile = this.userProfileRepository.merge(
      profile,
      updateUserProfileDto,
    );
    return this.userProfileRepository.save(updatedProfile);
  }

  async uploadProfilePicture(
    userId: string,
    filePath: string,
  ): Promise<UserProfile> {
    // Find the user
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    try {
      // Try to find existing profile
      const profile = await this.findOne(userId);

      // we are deleting this old picture to free up disk space
      if (profile.profilePicture) {
        const oldFile = join(process.cwd(), profile.profilePicture);
        try {
          await new Promise<void>((resolve, reject) => {
            unlink(oldFile, (err) => {
              if (err) return reject(err);
              resolve();
            });
          });
        } catch (error) {
          console.warn(`File not found or cannot delete: ${oldFile}`, error);
        }
      }

      profile.profilePicture = filePath;
      return this.userProfileRepository.save(profile);
    } catch (error) {
      // Profile not found, create a new one
      const fullName = `${user.firstName} ${user.lastName}`;
      return this.create(userId, {
        fullName,
        profilePicture: filePath,
      } as CreateUserProfileDto);
    }
  }

  async removeProfilePicture(userId: string): Promise<UserProfile> {
    const profile = await this.findOne(userId);

    if (!profile.profilePicture) return profile;

    const filePath = join(process.cwd(), profile.profilePicture);

    try {
      await new Promise<void>((resolve, reject) => {
        unlink(filePath, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
    } catch (error) {
      console.warn(`File not found or cannot delete: ${filePath}`, error);
    }

    profile.profilePicture = null;
    return await this.userProfileRepository.save(profile);
  }
}
