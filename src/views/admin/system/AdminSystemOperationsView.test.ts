import { APP_ROUTES } from '@/config/routes';
import { AVAILABLE_CODE_MIGRATIONS } from '@/libs/models/codeMigration';
import {
  CapabilityContext,
  hasCapability,
} from '@/libs/utils/auth/capabilities';
import { describe, expect, it } from 'vitest';

describe('AdminSystemOperations & Code Migrations', () => {
  it('registers the expected system operations route in English under superAdmin', () => {
    expect(APP_ROUTES.superAdmin.systemOperations).toBe('/system');
  });

  it('contains the monorepo cheat-sheet migrations with valid microservices', () => {
    expect(AVAILABLE_CODE_MIGRATIONS).toHaveLength(4);

    const microservices = AVAILABLE_CODE_MIGRATIONS.map((m) => m.microservice);
    expect(microservices).toContain('church');
    expect(microservices).toContain('user');
    expect(microservices).toContain('kid-church');

    const churchMig = AVAILABLE_CODE_MIGRATIONS.find(
      (m) => m.microservice === 'church',
    );
    expect(churchMig?.migrationName).toBe(
      'DecoupleChurchMemberIdsFromUserIds1790720000000',
    );

    const userMig = AVAILABLE_CODE_MIGRATIONS.find(
      (m) => m.microservice === 'user',
    );
    expect(userMig?.migrationName).toBe(
      'SyncExistingUsersToChurchMembers1790200001000',
    );

    const kidChurchMigs = AVAILABLE_CODE_MIGRATIONS.filter(
      (m) => m.microservice === 'kid-church',
    ).map((m) => m.migrationName);
    expect(kidChurchMigs).toContain('MigrateExistingKidsToUsers1792100001000');
    expect(kidChurchMigs).toContain(
      'SyncExistingKidsToChurchMembers1792200001000',
    );
  });

  it('restricts admin:run-code-migrations and admin:manage-system-operations strictly to SUPER_ADMIN', () => {
    const baseContext: CapabilityContext = {
      isAdmin: false,
      isSuperAdmin: false,
      isMinistryAdmin: false,
      isAreaCoordinator: false,
      isGroupCoordinator: false,
      isSupervisor: false,
      isServidor: false,
      canTakeVolunteerAttendance: false,
      canManageChurchReports: false,
      canViewTeam: false,
      canViewCreatorInfo: false,
      canViewRegistrationLog: false,
    };

    // Regular volunteer / non-admin cannot run migrations
    expect(hasCapability('admin:run-code-migrations', baseContext)).toBe(false);
    expect(hasCapability('admin:manage-system-operations', baseContext)).toBe(
      false,
    );

    // Church Admin / General Admin cannot access platform system operations
    const adminContext = { ...baseContext, isAdmin: true };
    expect(hasCapability('admin:run-code-migrations', adminContext)).toBe(
      false,
    );
    expect(hasCapability('admin:manage-system-operations', adminContext)).toBe(
      false,
    );

    // Super Admin can run migrations and manage system operations
    const superAdminContext = { ...baseContext, isSuperAdmin: true };
    expect(hasCapability('admin:run-code-migrations', superAdminContext)).toBe(
      true,
    );
    expect(
      hasCapability('admin:manage-system-operations', superAdminContext),
    ).toBe(true);
  });
});
