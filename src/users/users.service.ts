import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersService {
  constructor(
    private databaseService: DatabaseService,
    private configService: ConfigService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const knex = this.databaseService.getKnex();
    
    // Check if user already exists
    const existingUser = await knex('users')
      .where('email', createUserDto.email)
      .first();
      
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = this.configService.get<number>('app.bcryptSaltRounds');
    const hashedPassword = await bcrypt.hash(createUserDto.password, saltRounds);

    const [userId] = await knex('users').insert({
      ...createUserDto,
      password: hashedPassword,
    });

    return this.findOne(userId);
  }

  async findAll(): Promise<User[]> {
    const knex = this.databaseService.getKnex();
    const users = await knex('users')
      .select('id', 'email', 'firstName', 'lastName', 'role', 'isActive', 'emailVerifiedAt', 'createdAt', 'updatedAt')
      .orderBy('createdAt', 'desc');
      
    return users.map(user => new User(user));
  }

  async findOne(id: string): Promise<User> {
    const knex = this.databaseService.getKnex();
    const user = await knex('users')
      .select('id', 'email', 'firstName', 'lastName', 'role', 'isActive', 'emailVerifiedAt', 'createdAt', 'updatedAt')
      .where('id', id)
      .first();
      
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return new User(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const knex = this.databaseService.getKnex();
    const user = await knex('users')
      .where('email', email)
      .first();
      
    return user ? new User(user) : null;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const knex = this.databaseService.getKnex();
    
    const user = await this.findOne(id);
    
    // Check for email conflicts if email is being updated
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await knex('users')
        .where('email', updateUserDto.email)
        .whereNot('id', id)
        .first();
        
      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }
    }

    await knex('users')
      .where('id', id)
      .update({
        ...updateUserDto,
        updatedAt: new Date(),
      });

    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    const user = await this.findOne(id);
    
    await knex('users')
      .where('id', id)
      .delete();
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }
}