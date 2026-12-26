import { useState } from 'react';

import { texts } from '@/shared/texts/es';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ClientsIcon, SearchIcon } from '@/shared/ui/icons';
import { PaginatedList } from '@/shared/ui/PaginatedList';
import { Screen } from '@/shared/ui/Screen';
import { SearchInput } from '@/shared/ui/SearchInput';
import { useDebouncedText } from '@/shared/ui/useDebouncedText';

import { useClients } from '../application/queries';
import { ClientCard } from './ClientCard';

const t = texts.clients;

/** Read only: administration does not create or modify clients. */
export function ClientsScreen() {
  const [search, setSearch] = useState('');
  const debounced = useDebouncedText(search.trim());
  const query = useClients(debounced);
  const total = query.data?.total;

  return (
    <Screen
      title={t.title}
      detail={debounced === '' && total !== undefined ? t.total(total) : undefined}
      width="wide"
    >
      <div className="page pt-1 pb-2">
        <SearchInput value={search} onChange={setSearch} hint={t.search} />
      </div>
      <PaginatedList
        query={query}
        keyExtractor={({ id }) => id}
        draw={(client) => <ClientCard client={client} />}
        columns
        empty={
          debounced === '' ? (
            <EmptyState icons={[ClientsIcon]} title={t.emptyTitle} detail={t.emptyDetail} />
          ) : (
            <EmptyState icons={[SearchIcon]} title={t.noResults} detail={t.noResultsDetail} />
          )
        }
      />
    </Screen>
  );
}
