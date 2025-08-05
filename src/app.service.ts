import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database/database.service';

@Injectable()
export class AppService {
  constructor(private databaseService: DatabaseService) {}

  getHello(): string {
    return 'E-commerce Product Catalog API is running!';
  }

  async getHealth() {
    try {
      // Check database connection
      const knex = this.databaseService.getKnex();
      await knex.raw('SELECT 1');
      
      return {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        services: {
          database: 'connected',
          api: 'running',
        },
        version: '1.0.0',
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        services: {
          database: 'disconnected',
          api: 'running',
        },
        error: error.message,
      };
    }
  }
}