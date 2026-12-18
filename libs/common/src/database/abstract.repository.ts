import { Model, Types, type QueryFilter, type UpdateQuery } from 'mongoose';
import { AbstractSchema } from './abstract.schema.js';
import { Logger, NotFoundException } from '@nestjs/common';

export abstract class AbstractRepository<TDocument extends AbstractSchema> {
  protected abstract readonly logger: Logger;

  constructor(protected readonly model: Model<TDocument>) {}

  async create(document: Omit<TDocument, '_id'>): Promise<TDocument> {
    const createdDocument = new this.model({
      ...document,
      _id: new Types.ObjectId(),
    } as TDocument);
    return (await createdDocument.save()).toObject() as unknown as TDocument;
  }

  async findById(id: string): Promise<TDocument | null> {
    if (!this.isValidId(id)) return null;
    const document = await this.model.findById(id).lean().exec();
    if (!document) {
      this.logger.warn(`No document found for id: ${id}`);
      throw new NotFoundException(`Document with id ${id} not found`);
    }
    return document as unknown as TDocument | null;
  }

  async findOne(filter: QueryFilter<TDocument>): Promise<TDocument | null> {
    const document = await this.model.findOne(filter).lean().exec();
    if (!document) {
      this.logger.warn(
        `No document found for filter: ${JSON.stringify(filter)}`,
      );
      throw new NotFoundException(
        `Document matching filter ${JSON.stringify(filter)} not found`,
      );
    }
    return document as unknown as TDocument | null;
  }

  async find(filter: QueryFilter<TDocument>): Promise<TDocument[]> {
    const documents = await this.model.find(filter).lean().exec();
    if (documents.length === 0) {
      this.logger.warn(
        `No documents found for filter: ${JSON.stringify(filter)}`,
      );
    }
    return documents as unknown as TDocument[];
  }

  async update(
    id: string,
    document: Partial<Omit<TDocument, '_id'>>,
  ): Promise<TDocument | null> {
    if (!this.isValidId(id)) return null;
    const updated = await this.model
      .findByIdAndUpdate(id, { $set: document } as UpdateQuery<TDocument>, {
        new: true,
        runValidators: true,
      })
      .lean()
      .exec();
    if (!updated) {
      this.logger.warn(`No document found to update for id: ${id}`);
      throw new NotFoundException(`Document with id ${id} not found`);
    }
    return updated as unknown as TDocument | null;
  }

  async delete(id: string): Promise<TDocument | null> {
    if (!this.isValidId(id)) return null;
    const deleted = await this.model.findByIdAndDelete(id).lean().exec();
    if (!deleted) {
      this.logger.warn(`No document found to delete for id: ${id}`);
      throw new NotFoundException(`Document with id ${id} not found`);
    }
    return deleted as unknown as TDocument | null;
  }

  private isValidId(id: string): boolean {
    const valid = Types.ObjectId.isValid(id);
    if (!valid) {
      this.logger.warn(`Invalid ObjectId: ${id}`);
    }
    return valid;
  }
}
