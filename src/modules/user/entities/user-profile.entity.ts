import { BaseEntity } from 'src/common/entities/base.entity';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { User } from './user.entity';

export enum GENDER {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

@Entity()
export class UserProfile extends BaseEntity {
  @Column({ length: 255 })
  fullName: string;

  @Column({ type: 'enum', enum: GENDER, nullable: true })
  gender?: GENDER;

  @Column({ type: 'date', nullable: true })
  dateOfBirth?: Date;

  @Column({ length: 500, nullable: true, type: 'varchar' })
  profilePicture?: string | null;

  @Column({ length: 10, default: 'en' })
  preferredLanguage: string;

  @Column({ length: 255, nullable: true })
  bio?: string;

  @Column({ nullable: true })
  phoneNumber?: string;

  @Column({ default: false })
  newsletterSubscribed: boolean;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column()
  userId: string;
}
