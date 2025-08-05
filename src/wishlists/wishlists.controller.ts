import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  ParseUUIDPipe,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { WishlistsService } from './wishlists.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Wishlists')
@Controller('api/v1/wishlists')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WishlistsController {
  constructor(private readonly wishlistsService: WishlistsService) {}

  @Post(':productId')
  @ApiOperation({ summary: 'Add product to wishlist' })
  @ApiResponse({ status: 201, description: 'Product added to wishlist' })
  @ApiResponse({ status: 409, description: 'Product already in wishlist' })
  addToWishlist(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Request() req,
  ) {
    return this.wishlistsService.addToWishlist(req.user.id, productId);
  }

  @Get()
  @ApiOperation({ summary: 'Get user wishlist' })
  @ApiResponse({ status: 200, description: 'Wishlist retrieved successfully' })
  getUserWishlist(@Request() req) {
    return this.wishlistsService.getUserWishlist(req.user.id);
  }

  @Get('check/:productId')
  @ApiOperation({ summary: 'Check if product is in wishlist' })
  @ApiResponse({ status: 200, description: 'Wishlist status checked' })
  isInWishlist(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Request() req,
  ) {
    return this.wishlistsService.isInWishlist(req.user.id, productId);
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Remove product from wishlist' })
  @ApiResponse({ status: 200, description: 'Product removed from wishlist' })
  @ApiResponse({ status: 404, description: 'Product not found in wishlist' })
  removeFromWishlist(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Request() req,
  ) {
    return this.wishlistsService.removeFromWishlist(req.user.id, productId);
  }

  @Delete()
  @ApiOperation({ summary: 'Clear entire wishlist' })
  @ApiResponse({ status: 200, description: 'Wishlist cleared successfully' })
  clearWishlist(@Request() req) {
    return this.wishlistsService.clearWishlist(req.user.id);
  }
}