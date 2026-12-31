import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PatternsService } from '../../application/services/patterns.service.js';

@Injectable()
export class PatternsCronService {
  private readonly logger = new Logger(PatternsCronService.name);
  private isRunning = false;

  constructor(private readonly patternsService: PatternsService) {}

  @Cron(CronExpression.EVERY_10_MINUTES, { name: 'compute-personal-patterns' })
  async computePatterns(): Promise<void> {
    if (this.isRunning) {
      this.logger.warn('Previous patterns run is still in progress. Skipping.');
      return;
    }

    this.isRunning = true;
    try {
      const { computed, failed } =
        await this.patternsService.computeForEligibleUsers();
      if (computed + failed > 0) {
        this.logger.log(
          `Patterns computation completed. Computed: ${computed}, Failed: ${failed}`,
        );
      }
    } catch (error) {
      this.logger.error('Error in patterns cron:', error);
    } finally {
      this.isRunning = false;
    }
  }
}
