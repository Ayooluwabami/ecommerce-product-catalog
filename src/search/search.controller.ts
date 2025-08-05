import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SearchService, SearchQuery } from './search.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Search')
@Controller('api/v1/search')
@Public()
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('products')
  @ApiOperation({ summary: 'Search products' })
  @ApiQuery({ name: 'q', description: 'Search query', required: true })
  @ApiQuery({ name: 'category', description: 'Category slug', required: false })
  @ApiQuery({ name: 'minPrice', description: 'Minimum price', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', description: 'Maximum price', required: false, type: Number })
  @ApiQuery({ name: 'page', description: 'Page number', required: false, type: Number })
  @ApiQuery({ name: 'limit', description: 'Items per page', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', description: 'Sort field', required: false })
  @ApiQuery({ name: 'sortOrder', description: 'Sort order', required: false, enum: ['asc', 'desc'] })
  @ApiResponse({ status: 200, description: 'Search results retrieved successfully' })
  searchProducts(@Query() query: SearchQuery) {
    return this.searchService.searchProducts(query);
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get search suggestions' })
  @ApiQuery({ name: 'q', description: 'Search query', required: true })
  @ApiQuery({ name: 'limit', description: 'Number of suggestions', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Search suggestions retrieved successfully' })
  getSearchSuggestions(
    @Query('q') query: string,
    @Query('limit') limit?: number,
  ) {
    return this.searchService.getSearchSuggestions(query, limit);
  }

  @Get('popular')
  @ApiOperation({ summary: 'Get popular search terms' })
  @ApiQuery({ name: 'limit', description: 'Number of terms', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Popular search terms retrieved successfully' })
  getPopularSearchTerms(@Query('limit') limit?: number) {
    return this.searchService.getPopularSearchTerms(limit);
  }
}