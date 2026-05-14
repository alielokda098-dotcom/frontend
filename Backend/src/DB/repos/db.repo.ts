import type { FindOptions, Model, WhereOptions } from "sequelize";

export class DbRepository<T extends Model> {
  constructor(protected readonly model: any) {}

  async create(data: Partial<T>): Promise<T> {
    return await this.model.create(data);
  }

  async find({
    filter,
    select,
    options,
  }: {
    filter?: WhereOptions;
    select?: any;
    options?: FindOptions;
  }): Promise<T[]> {
    return await this.model.findAll({
      where: filter,
      attributes: select,
      ...options,
    });
  }

  async findOne(
    filter: WhereOptions,
    select?: any,
    options?: FindOptions,
  ): Promise<T | null> {
    return await this.model.findOne({
      where: filter,
      attributes: select,
      ...options,
    });
  }

  async findById(id: number | string): Promise<T | null> {
    return await this.model.findByPk(id);
  }

  async findOneAndUpdate(
    filter: WhereOptions,
    update: any,
  ): Promise<[number, T[]]> {
    return await this.model.update(update, {
      where: filter,
      returning: true,
    });
  }

  async updateOne(filter: WhereOptions, update: any): Promise<[number]> {
    return await this.model.update(update, {
      where: filter,
    });
  }

  async deleteOne(
    filter: WhereOptions,
    options: { transaction: any },
  ): Promise<number> {
    return await this.model.destroy({
      where: filter,
      ...options,
    });
  }

  async findOneAndDelete(filter: WhereOptions): Promise<number> {
    return await this.model.destroy({
      where: filter,
      limit: 1,
    });
  }

  async paginate({
    filter,
    select,
    page = 1,
    limit = 10,
  }: {
    filter?: WhereOptions;
    select?: any;
    page?: number;
    limit?: number;
  }) {
    if (page < 1) page = 1;

    const offset = (page - 1) * limit;

    const { count, rows } = await this.model.findAndCountAll({
      where: filter,
      attributes: select,
      limit,
      offset,
    });

    return {
      docs: rows,
      currentPage: page,
      countDocuments: count,
      numberOfPages: Math.ceil(count / limit),
    };
  }

  async softDelete(id: number): Promise<void> {
    await this.model.update({ isActive: false }, { where: { id } });
  }
  async hardDelete(id: number, options?: { transaction?: any }): Promise<void> {
    await this.model.destroy({ where: { id }, ...options });
  }

  async findAllActive(): Promise<T[]> {
    return await this.model.findAll({ where: { isActive: true } });
  }
  async findByPk(id: number, options?: { transaction?: any; include?: any[] }) {
    return await this.model.findByPk(id, options);
  }

  async findWithPagination(options: {
    where?: any;
    limit: number;
    offset: number;
    order?: any[];
    include?: any[];
  }): Promise<{ rows: T[]; count: number }> {
    const result = await this.model.findAndCountAll(options);
    return {
      rows: result.rows,
      count: result.count,
    };
  }

  async createMany(
    items: any[],
    options?: { transaction?: any },
  ): Promise<T[]> {
    return await this.model.bulkCreate(items, options);
  }
  async createWithTransaction(
    data: Partial<T>,
    options?: { transaction?: any },
  ): Promise<T> {
    return await this.model.create(data, options);
  }
}
