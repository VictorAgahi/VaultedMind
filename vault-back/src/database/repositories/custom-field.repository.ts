import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { AbstractBaseRepository } from './base.repository.js';
import { CustomFieldModel } from '../models/custom-field.model.js';
import type {
  CustomFieldAppleWatchMetricUpdate,
  CustomFieldAutofillUpdate,
  CustomFieldConstructOverrideUpdate,
  CustomFieldGoalUpdate,
} from '../../modules/health/domain/entities/custom-field.entity.js';
import {
  AppleWatchMetric,
  CustomField,
} from '../../modules/health/domain/entities/custom-field.entity.js';
import { CustomFieldMapper } from '../mappers/custom-field.mapper.js';
import { FieldValueModel } from '../models/field-value.model.js';
import { EncryptionService } from '../../common/security/encryption.service.js';
import { FieldType } from '../../modules/health/domain/enums/field-type.enum.js';
import {
  parseMultiSelectValue,
  serializeMultiSelectValue,
} from '../../modules/health/domain/services/multi-select-value.js';

@Injectable()
export class CustomFieldRepository extends AbstractBaseRepository<CustomFieldModel> {
  constructor(
    @InjectRepository(CustomFieldModel)
    customFieldRepository: Repository<CustomFieldModel>,
    private readonly encryptionService: EncryptionService,
  ) {
    super(customFieldRepository);
  }

  async findDomainById(id: string): Promise<CustomField> {
    const model = await this.findById(id);
    return CustomFieldMapper.toDomain(model);
  }

  async findByUserId(userId: string): Promise<CustomField[]> {
    const [models] = await this.repository.findAndCount({ where: { userId } });
    return models.map((model) => CustomFieldMapper.toDomain(model));
  }

  async saveDomain(entity: CustomField): Promise<CustomField> {
    const model = CustomFieldMapper.toPersistence(entity);
    const savedModel = await this.repository.save(model);
    return CustomFieldMapper.toDomain(savedModel);
  }

  async updateDomain(
    id: string,
    updates: Partial<
      Pick<
        CustomField,
        | 'name'
        | 'isActive'
        | 'optionsOrder'
        | 'category'
        | 'rememberLastValue'
        | 'min'
        | 'max'
        | 'subFields'
      >
    > &
      CustomFieldAppleWatchMetricUpdate &
      CustomFieldGoalUpdate &
      CustomFieldConstructOverrideUpdate &
      CustomFieldAutofillUpdate,
  ): Promise<CustomField> {
    await this.repository.update(id, updates);
    return this.findDomainById(id);
  }

  /** Unlinks the metric from the user's other fields so a metric feeds a single field. */
  async clearAppleWatchMetric(
    userId: string,
    metric: AppleWatchMetric,
    exceptFieldId: string,
  ): Promise<void> {
    await this.repository.update(
      { userId, appleWatchMetric: metric, id: Not(exceptFieldId) },
      { appleWatchMetric: null, appleWatchUnit: null },
    );
  }

  /** Stores the automatic construct together with the hash of what it was computed from. */
  async saveConstruct(
    id: string,
    construct: string,
    constructNameHash: string,
  ): Promise<void> {
    await this.repository.update(id, { construct, constructNameHash });
  }

  /**
   * Turns a choice field into a multi-select one in a single transaction: the type changes
   * and every stored value becomes a list holding that value. Returns the values rewritten.
   */
  async convertToMultiSelect(id: string): Promise<number> {
    return this.repository.manager.transaction(
      async (manager): Promise<number> => {
        const values = manager.getRepository(FieldValueModel);
        const stored = await values.find({ where: { customFieldId: id } });
        for (const row of stored) {
          const plain = this.encryptionService.decrypt(row.value);
          const converted = serializeMultiSelectValue(
            parseMultiSelectValue(plain),
          );
          await values.update(row.id, {
            value: this.encryptionService.encrypt(converted),
          });
        }
        await manager
          .getRepository(CustomFieldModel)
          .update(id, { fieldType: FieldType.MULTI_SELECT });
        return stored.length;
      },
    );
  }

  async deleteById(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
