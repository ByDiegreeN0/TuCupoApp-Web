export interface Service {
  id: string;
  name: string;
  description: string;
  image: string | null;
  /** Minutes. */
  duration: number;
  /** COP. */
  price: number;
  active: boolean;
}

export type ServiceData = Omit<Service, 'id'>;

/** A service with appointments is not deleted: it is deactivated to keep the history. */
export type RemovalResult = 'DELETED' | 'DEACTIVATED';
