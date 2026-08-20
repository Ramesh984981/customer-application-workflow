import { prisma } from "../db";

export interface CreateCustomerInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  company?: string;
}

export class CustomerService {
  /**
   * Create a new customer
   */
  static async create(data: CreateCustomerInput) {
    const existing = await prisma.customer.findUnique({
      where: { email: data.email },
    });

    if (existing) {
      throw new Error("CUSTOMER_EMAIL_EXISTS");
    }

    return prisma.customer.create({
      data: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        email: data.email.trim().toLowerCase(),
        phone: data.phone.trim(),
        address: data.address.trim(),
        company: data.company?.trim() || null,
      },
    });
  }

  /**
   * Search / List customers with pagination
   */
  static async list(search?: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { firstName: { contains: q } },
        { lastName: { contains: q } },
        { email: { contains: q } },
        { phone: { contains: q } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          _count: {
            select: { applications: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ]);

    return {
      customers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get single customer with associated applications
   */
  static async getById(id: string) {
    return prisma.customer.findUnique({
      where: { id },
      include: {
        applications: {
          include: {
            assignedUser: { select: { id: true, name: true, email: true } },
            team: { select: { id: true, name: true } },
            _count: { select: { workItems: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  /**
   * Update customer details
   */
  static async update(id: string, data: Partial<CreateCustomerInput>) {
    return prisma.customer.update({
      where: { id },
      data: {
        ...(data.firstName && { firstName: data.firstName.trim() }),
        ...(data.lastName && { lastName: data.lastName.trim() }),
        ...(data.phone && { phone: data.phone.trim() }),
        ...(data.address && { address: data.address.trim() }),
        ...(data.company !== undefined && { company: data.company?.trim() || null }),
      },
    });
  }
}
