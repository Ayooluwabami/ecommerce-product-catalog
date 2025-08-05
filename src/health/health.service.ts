import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CacheService } from '../cache/cache.service';

@Injectable()
export class HealthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly cacheService: CacheService,
  ) {}

  async check() {
    const status = 'ok';
    const timestamp = new Date().toISOString();
    const uptime = process.uptime();

    return {
      status,
      timestamp,
      uptime: `${Math.floor(uptime)}s`,
    };
  }

  async detailedCheck() {
    const timestamp = new Date().toISOString();
    const uptime = process.uptime();
    
    // Check database connection
    let database = { status: 'ok', responseTime: 0 };
    try {
      const start = Date.now();
      await this.databaseService.knex.raw('SELECT 1');
      database.responseTime = Date.now() - start;
    } catch (error) {
      database = { status: 'error', responseTime: 0 };
    }

    // Check cache
    const cache = {
      status: 'ok',
      stats: this.cacheService.getStats(),
    };

    // Memory usage
    const memoryUsage = process.memoryUsage();
    const memory = {
      rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
      heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
      external: `${Math.round(memoryUsage.external / 1024 / 1024)}MB`,
    };

    const overallStatus = database.status === 'ok' && cache.status === 'ok' ? 'ok' : 'error';

    return {
      status: overallStatus,
      timestamp,
      uptime: `${Math.floor(uptime)}s`,
      services: {
        database,
        cache,
      },
      system: {
        memory,
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
      },
    };
  }
}