import { PERMISSIONS, normalizePermissions, hasAnyPermission, hasPermission } from './permissions';

describe('hasPermission', () => {
  it('grants only what is in the list', () => {
    expect(hasPermission(['dashboard.read'], 'dashboard.read')).toBe(true);
    expect(hasPermission(['dashboard.read'], 'clients.read')).toBe(false);
  });

  it('denies while permissions have not loaded', () => {
    expect(hasPermission(null, 'dashboard.read')).toBe(false);
    expect(hasPermission(undefined, 'dashboard.read')).toBe(false);
  });

  it('denies a permission the app does not know, even if it is in the list', () => {
    expect(hasPermission(['root.all'], 'root.all')).toBe(false);
  });

  it('write does not imply read', () => {
    expect(hasPermission(['services.write'], 'services.read')).toBe(false);
  });
});

describe('hasAnyPermission', () => {
  it('one is enough', () => {
    expect(
      hasAnyPermission(['appointments.own.read'], ['appointments.read', 'appointments.own.read']),
    ).toBe(true);
  });

  it('denies with an empty or unloaded list', () => {
    expect(hasAnyPermission(['dashboard.read'], [])).toBe(false);
    expect(hasAnyPermission(null, ['dashboard.read'])).toBe(false);
  });
});

describe('normalizePermissions', () => {
  it('discards unknown, repeated and non-text values', () => {
    expect(normalizePermissions(['faq.read', 'faq.read', 'root.all', 7, null])).toEqual([
      'faq.read',
    ]);
  });

  it('returns empty when the response is not a list', () => {
    expect(normalizePermissions(undefined)).toEqual([]);
    expect(normalizePermissions({ 0: 'faq.read' })).toEqual([]);
  });

  it('the catalog has no duplicates', () => {
    expect(new Set(PERMISSIONS).size).toBe(PERMISSIONS.length);
  });
});
