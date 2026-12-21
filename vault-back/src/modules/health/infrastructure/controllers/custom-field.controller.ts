import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CustomFieldService } from '../../application/services/custom-field.service.js';
import {
  CreateCustomFieldDto,
  UpdateCustomFieldDto,
  CustomFieldResponseDto,
} from '../../application/dtos/custom-field.dto.js';
import { AuthUser } from '../../../auth/domain/interfaces/auth-user.interface.js';
import { CustomField } from '../../domain/entities/custom-field.entity.js';
import { v4 as uuidv4 } from 'uuid';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard.js';

@Controller('health/custom-fields')
@UseGuards(JwtAuthGuard)
export class CustomFieldController {
  constructor(private readonly customFieldService: CustomFieldService) {}

  @Post()
  async create(
    @Body() dto: CreateCustomFieldDto,
    @Req() req: { user: AuthUser },
  ): Promise<CustomFieldResponseDto> {
    const entity = new CustomField(
      uuidv4(),
      req.user.id,
      dto.name,
      dto.fieldType,
      true,
      new Date(),
      new Date(),
      dto.optionsOrder,
      dto.category,
      dto.rememberLastValue || false,
      dto.min,
      dto.max,
      dto.appleWatchMetric,
      dto.subFields,
      dto.goalTarget ?? undefined,
      dto.goalDirection ?? undefined,
      undefined,
      undefined,
      dto.constructOverride ?? undefined,
      dto.autofillMode ?? 'AUTO',
    );

    const saved = await this.customFieldService.createField(entity);
    return this.mapToResponse(saved);
  }

  @Get()
  async findAll(
    @Req() req: { user: AuthUser },
  ): Promise<CustomFieldResponseDto[]> {
    const fields = await this.customFieldService.findByUserId(req.user.id);
    return fields.map((f) => this.mapToResponse(f));
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @Req() req: { user: AuthUser },
  ): Promise<CustomFieldResponseDto> {
    const field = await this.customFieldService.findById(id, req.user.id);
    return this.mapToResponse(field);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomFieldDto,
    @Req() req: { user: AuthUser },
  ): Promise<CustomFieldResponseDto> {
    const { field, healthFilledDays } =
      await this.customFieldService.updateFieldAndBackfill(
        id,
        req.user.id,
        dto,
      );
    return {
      ...this.mapToResponse(field),
      ...(healthFilledDays !== undefined && { healthFilledDays }),
    };
  }

  @Post(':id/convert-to-multi-select')
  async convertToMultiSelect(
    @Param('id') id: string,
    @Req() req: { user: AuthUser },
  ): Promise<CustomFieldResponseDto> {
    const field = await this.customFieldService.convertToMultiSelect(
      id,
      req.user.id,
    );
    return this.mapToResponse(field);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id') id: string,
    @Req() req: { user: AuthUser },
  ): Promise<void> {
    await this.customFieldService.deleteField(id, req.user.id);
  }

  private mapToResponse(entity: CustomField): CustomFieldResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      fieldType: entity.fieldType,
      isActive: entity.isActive,
      optionsOrder: entity.optionsOrder,
      category: entity.category,
      rememberLastValue: entity.rememberLastValue,
      min: entity.min,
      max: entity.max,
      appleWatchMetric: entity.appleWatchMetric,
      appleWatchUnit: entity.appleWatchUnit,
      subFields: entity.subFields,
      goalTarget: entity.goalTarget,
      goalDirection: entity.goalDirection,
      construct: entity.construct,
      constructOverride: entity.constructOverride,
      autofillMode: entity.autofillMode,
      createdAt: entity.createdAt,
    };
  }
}
