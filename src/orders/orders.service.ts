import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { ProductsService } from '../products/products.service';
import { InventoryService } from '../inventory/inventory.service';
import { CouponsService } from '../coupons/coupons.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderQueryDto } from './dto/order-query.dto';
import { Order, OrderItem, OrderStatus } from './entities/order.entity';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import { calculatePagination, createPaginatedResult, getPaginationParams } from '../common/utils/pagination.util';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrdersService {
  constructor(
    private databaseService: DatabaseService,
    private productsService: ProductsService,
    private inventoryService: InventoryService,
    private couponsService: CouponsService,
    private notificationsService: NotificationsService,
  ) {}

  async create(userId: string, createOrderDto: CreateOrderDto): Promise<Order> {
    const knex = this.databaseService.getKnex();
    
    // Validate products and calculate totals
    let subtotal = 0;
    const orderItems = [];
    
    for (const item of createOrderDto.items) {
      const product = await this.productsService.findOne(item.productId);
      
      if (!product.isActive) {
        throw new BadRequestException(`Product ${product.name} is not available`);
      }

      // Check inventory availability
      const inventory = await this.inventoryService.findByProductId(item.productId);
      if (inventory.trackQuantity && inventory.availableQuantity < item.quantity) {
        if (!inventory.allowBackorders) {
          throw new BadRequestException(`Insufficient stock for ${product.name}`);
        }
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;
      
      orderItems.push({
        productId: item.productId,
        productName: product.name,
        productSku: product.sku,
        unitPrice: product.price,
        quantity: item.quantity,
        totalPrice: itemTotal,
        productSnapshot: JSON.stringify({
          name: product.name,
          description: product.description,
          images: product.images,
          attributes: product.attributes,
        }),
      });
    }

    const taxAmount = createOrderDto.taxAmount || 0;
    const shippingAmount = createOrderDto.shippingAmount || 0;
    const discountAmount = createOrderDto.discountAmount || 0;
    const totalAmount = subtotal + taxAmount + shippingAmount - discountAmount;

    // Generate order number
    const orderNumber = await this.generateOrderNumber();

    // Start transaction
    const trx = await knex.transaction();
    
    try {
      // Create order
      const [orderId] = await trx('orders').insert({
        orderNumber,
        userId,
        status: OrderStatus.PENDING,
        subtotal,
        taxAmount,
        shippingAmount,
        discountAmount,
        totalAmount,
        shippingAddress: JSON.stringify(createOrderDto.shippingAddress),
        billingAddress: createOrderDto.billingAddress ? JSON.stringify(createOrderDto.billingAddress) : null,
        notes: createOrderDto.notes,
      });

      // Create order items
      const orderItemsWithOrderId = orderItems.map(item => ({
        ...item,
        orderId,
      }));
      
      await trx('order_items').insert(orderItemsWithOrderId);

      // Reserve inventory
      for (const item of createOrderDto.items) {
        await this.inventoryService.reserveStock(item.productId, item.quantity);
      }

      await trx.commit();
      return this.findOne(orderId);
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async findAll(query: OrderQueryDto, userRole?: string, userId?: string): Promise<PaginatedResult<Order>> {
    const knex = this.databaseService.getKnex();
    const { page, limit, offset } = getPaginationParams(query);
    
    let baseQuery = knex('orders')
      .leftJoin('users', 'orders.userId', 'users.id')
      .select(
        'orders.*',
        'users.firstName as userFirstName',
        'users.lastName as userLastName',
        'users.email as userEmail'
      );

    // Apply user-specific filtering for non-admin users
    if (userRole !== 'admin' && userId) {
      baseQuery = baseQuery.where('orders.userId', userId);
    }

    // Apply filters
    if (query.status) {
      baseQuery = baseQuery.where('orders.status', query.status);
    }

    if (query.userId && userRole === 'admin') {
      baseQuery = baseQuery.where('orders.userId', query.userId);
    }

    if (query.orderNumber) {
      baseQuery = baseQuery.where('orders.orderNumber', 'like', `%${query.orderNumber}%`);
    }

    // Count total items
    const totalResult = await baseQuery.clone().count('orders.id as count').first();
    const totalItems = totalResult?.count || 0;

    // Apply sorting
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';
    baseQuery = baseQuery.orderBy(`orders.${sortBy}`, sortOrder);

    // Apply pagination
    const orders = await baseQuery.limit(limit).offset(offset);
    
    const meta = calculatePagination(query, Number(totalItems));
    
    return createPaginatedResult(
      orders.map(order => new Order(order)),
      meta
    );
  }

  async findOne(id: string, userRole?: string, userId?: string): Promise<Order> {
    const knex = this.databaseService.getKnex();
    
    let query = knex('orders')
      .leftJoin('users', 'orders.userId', 'users.id')
      .select(
        'orders.*',
        'users.firstName as userFirstName',
        'users.lastName as userLastName',
        'users.email as userEmail'
      )
      .where('orders.id', id);

    // Apply user-specific filtering for non-admin users
    if (userRole !== 'admin' && userId) {
      query = query.where('orders.userId', userId);
    }

    const order = await query.first();
      
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Get order items
    const orderItems = await knex('order_items')
      .leftJoin('products', 'order_items.productId', 'products.id')
      .select(
        'order_items.*',
        'products.name as currentProductName',
        'products.isActive as productIsActive'
      )
      .where('order_items.orderId', id);

    const orderEntity = new Order(order);
    orderEntity.orderItems = orderItems.map(item => new OrderItem(item));
    
    return orderEntity;
  }

  async updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto): Promise<Order> {
    const knex = this.databaseService.getKnex();
    
    const order = await this.findOne(id);
    
    // Validate status transition
    this.validateStatusTransition(order.status, updateOrderStatusDto.status);

    const updateData: any = {
      status: updateOrderStatusDto.status,
      updatedAt: new Date(),
    };

    // Set timestamp fields based on status
    switch (updateOrderStatusDto.status) {
      case OrderStatus.CONFIRMED:
        updateData.confirmedAt = new Date();
        break;
      case OrderStatus.SHIPPED:
        updateData.shippedAt = new Date();
        break;
      case OrderStatus.DELIVERED:
        updateData.deliveredAt = new Date();
        break;
    }

    await knex('orders')
      .where('id', id)
      .update(updateData);

    // Handle inventory changes based on status
    if (updateOrderStatusDto.status === OrderStatus.CONFIRMED) {
      // Fulfill reserved stock
      for (const item of order.orderItems) {
        await this.inventoryService.fulfillStock(item.productId, item.quantity);
      }
    } else if (updateOrderStatusDto.status === OrderStatus.CANCELLED) {
      // Release reserved stock
      for (const item of order.orderItems) {
        await this.inventoryService.releaseStock(item.productId, item.quantity);
      }
    }

    return this.findOne(id);
  }

  async remove(id: string, userRole?: string, userId?: string): Promise<void> {
    const knex = this.databaseService.getKnex();
    
    const order = await this.findOne(id, userRole, userId);
    
    if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.CANCELLED) {
      throw new BadRequestException('Can only delete pending or cancelled orders');
    }

    // Release reserved stock if order is pending
    if (order.status === OrderStatus.PENDING) {
      for (const item of order.orderItems) {
        await this.inventoryService.releaseStock(item.productId, item.quantity);
      }
    }

    // Delete order items first
    await knex('order_items')
      .where('orderId', id)
      .delete();

    // Delete order
    await knex('orders')
      .where('id', id)
      .delete();
  }

  private async generateOrderNumber(): Promise<string> {
    const knex = this.databaseService.getKnex();
    const prefix = 'ORD';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    let orderNumber = `${prefix}-${timestamp}-${random}`;
    
    // Ensure uniqueness
    const existing = await knex('orders')
      .where('orderNumber', orderNumber)
      .first();
      
    if (existing) {
      orderNumber = `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    }
    
    return orderNumber;
  }

  private validateStatusTransition(currentStatus: OrderStatus, newStatus: OrderStatus): void {
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
      [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
      [OrderStatus.DELIVERED]: [OrderStatus.REFUNDED],
      [OrderStatus.CANCELLED]: [],
      [OrderStatus.REFUNDED]: [],
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${currentStatus} to ${newStatus}`,
      );
    }
  }
}