import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ShippingService } from './shipping.service';
import { CreateShippingMethodDto } from './dto/create-shipping-method.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('shipping')
@Controller('shipping')
export class ShippingController {
  constructor(private readonly shippingService: ShippingService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create shipping method' })
  @ApiResponse({ status: 201, description: 'Shipping method created successfully' })
  create(@Body() createShippingMethodDto: CreateShippingMethodDto) {
    return this.shippingService.create(createShippingMethodDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all shipping methods' })
  @ApiResponse({ status: 200, description: 'List of shipping methods' })
  findAll() {
    return this.shippingService.findAll();
  }

  @Get('calculate')
  @ApiOperation({ summary: 'Calculate shipping cost' })
  @ApiResponse({ status: 200, description: 'Calculated shipping cost' })
  async calculateCost(
    @Query('methodId') methodId: number,
    @Query('weight') weight: number,
    @Query('distance') distance?: number,
  ) {
    const cost = await this.shippingService.calculateShippingCost(methodId, weight, distance);
    return { cost };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get shipping method by ID' })
  @ApiResponse({ status: 200, description: 'Shipping method details' })
  findOne(@Param('id') id: string) {
    return this.shippingService.findOne(+id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update shipping method' })
  @ApiResponse({ status: 200, description: 'Shipping method updated successfully' })
  update(@Param('id') id: string, @Body() updateShippingMethodDto: Partial<CreateShippingMethodDto>) {
    return this.shippingService.update(+id, updateShippingMethodDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete shipping method' })
  @ApiResponse({ status: 200, description: 'Shipping method deleted successfully' })
  remove(@Param('id') id: string) {
    return this.shippingService.remove(+id);
  }
}