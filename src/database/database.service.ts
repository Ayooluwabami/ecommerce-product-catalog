import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Knex, knex } from 'knex';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private knexInstance: Knex;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    const dbConfig = this.configService.get('database');
    this.knexInstance = knex(dbConfig);
    
    try {
      await this.knexInstance.raw('SELECT 1');
      console.log('Database connection established successfully');
    } catch (error) {
      console.error('Database connection failed:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.knexInstance.destroy();
  }

  getKnex(): Knex {
    return this.knexInstance;
  }

  async migrate() {
    return this.knexInstance.migrate.latest();
  }

  async rollback() {
    return this.knexInstance.migrate.rollback();
  }

  async seed() {
    return this.knexInstance.seed.run();
  }
}