import { TestClient } from './common/test-client.js';
import { v4 as uuidv4 } from 'uuid';
import { FieldType } from '../src/modules/health/domain/enums/field-type.enum.js';

interface FieldView {
  id: string;
  fieldType: FieldType;
  optionsOrder?: string[];
}

interface LogView {
  logDate: string;
  fieldValues?: { customFieldId: string; value: string }[];
}

interface ProfileView {
  preferences: { multiSelectPromptDone?: boolean };
}

async function registerAndLogin(client: TestClient): Promise<void> {
  const email = `multi-${uuidv4()}@example.com`;
  const password = 'Password123!';
  await client
    .post('/auth/register', { email, password, healthDataConsent: true })
    .expect(201);
  const res = await client.post('/auth/login', { email, password }).expect(200);
  client.setAuthCookie(res.header['set-cookie'][0]);
}

async function valuesOn(
  client: TestClient,
  fieldId: string,
): Promise<Map<string, string>> {
  const res = await client.get('/health/daily-logs').expect(200);
  const byDate = new Map<string, string>();
  for (const log of res.body as LogView[]) {
    const found = log.fieldValues?.find((v) => v.customFieldId === fieldId);
    if (found) {
      byDate.set(new Date(log.logDate).toISOString().slice(0, 10), found.value);
    }
  }
  return byDate;
}

describe('Multi-select fields (e2e)', () => {
  let owner: TestClient;
  let stranger: TestClient;

  beforeAll(async (): Promise<void> => {
    owner = await TestClient.create();
    stranger = await TestClient.create();
    await registerAndLogin(owner);
    await registerAndLogin(stranger);
  });

  afterAll(async (): Promise<void> => {
    await Promise.all([owner.close(), stranger.close()]);
  });

  it('should convert a choice field and keep each past answer as one picked option', async (): Promise<void> => {
    // Arrange
    const created = await owner
      .post('/health/custom-fields', {
        name: 'Motif',
        fieldType: FieldType.STRING,
        optionsOrder: ['Stress', 'Fatigue'],
      })
      .expect(201);
    const fieldId = (created.body as FieldView).id;
    await owner
      .post('/health/daily-logs/entry', {
        logDate: '2026-11-02',
        values: [{ customFieldId: fieldId, value: 'Stress' }],
      })
      .expect(201);

    // Act
    const res = await owner
      .post(`/health/custom-fields/${fieldId}/convert-to-multi-select`, {})
      .expect(201);

    // Assert
    expect((res.body as FieldView).fieldType).toBe(FieldType.MULTI_SELECT);
    const values = await valuesOn(owner, fieldId);
    expect(values.get('2026-11-02')).toBe('["Stress"]');
  });

  it('should store several options picked the same day', async (): Promise<void> => {
    // Arrange
    const created = await owner
      .post('/health/custom-fields', {
        name: 'Symptomes',
        fieldType: FieldType.MULTI_SELECT,
        optionsOrder: ['Stress', 'Insomnie'],
      })
      .expect(201);
    const fieldId = (created.body as FieldView).id;

    // Act
    await owner
      .post('/health/daily-logs/entry', {
        logDate: '2026-11-03',
        values: [{ customFieldId: fieldId, value: '["Stress","Insomnie"]' }],
      })
      .expect(201);

    // Assert
    const values = await valuesOn(owner, fieldId);
    expect(values.get('2026-11-03')).toBe('["Stress","Insomnie"]');
  });

  it('should refuse to convert a field without options', async (): Promise<void> => {
    // Arrange
    const created = await owner
      .post('/health/custom-fields', {
        name: 'Note libre',
        fieldType: FieldType.STRING,
      })
      .expect(201);

    // Act
    const res = await owner.post(
      `/health/custom-fields/${(created.body as FieldView).id}/convert-to-multi-select`,
      {},
    );

    // Assert
    expect(res.status).toBe(400);
  });

  it("should refuse to convert another user's field", async (): Promise<void> => {
    // Arrange
    const created = await owner
      .post('/health/custom-fields', {
        name: 'Humeur',
        fieldType: FieldType.STRING,
        optionsOrder: ['Bien', 'Mal'],
      })
      .expect(201);

    // Act
    const res = await stranger.post(
      `/health/custom-fields/${(created.body as FieldView).id}/convert-to-multi-select`,
      {},
    );

    // Assert
    expect(res.status).toBe(403);
  });

  it('should never offer the one-time conversion to a new account', async (): Promise<void> => {
    // Arrange
    const newAccount = stranger;

    // Act
    const res = await newAccount.get('/auth/me').expect(200);

    // Assert
    expect((res.body as ProfileView).preferences.multiSelectPromptDone).toBe(
      true,
    );
  });

  it('should only accept true for the one-time prompt flag', async (): Promise<void> => {
    // Arrange
    const update = { multiSelectPromptDone: false };

    // Act
    const res = await owner.patch('/users/me/preferences', update);

    // Assert
    expect(res.status).toBe(400);
  });
});
