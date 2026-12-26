import { Accordion } from '@heroui/react';
import { useState } from 'react';

import { texts } from '@/shared/texts/es';
import { AppText } from '@/shared/ui/AppText';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FaqIcon, SearchIcon } from '@/shared/ui/icons';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { SearchInput } from '@/shared/ui/SearchInput';
import { CardsSkeleton } from '@/shared/ui/Skeletons';

import { useFaq } from '../application/useFaq';
import { filterFaq, type FaqItem } from '../domain/faqItem';

const t = texts.faq;

export function FaqScreen() {
  const [search, setSearch] = useState('');
  return (
    <Screen title={t.title}>
      <div className="page pt-1 pb-2">
        <SearchInput value={search} onChange={setSearch} hint={t.search} />
      </div>
      <div className="page pt-3 pb-10">
        <QueryState
          query={useFaq()}
          skeleton={<CardsSkeleton count={6} height="h-16" />}
          isEmpty={(faq) => faq.length === 0}
          empty={<EmptyState icons={[FaqIcon]} title={t.emptyTitle} detail={t.emptyDetail} />}
        >
          {(faq) => <List faq={filterFaq(faq, search)} />}
        </QueryState>
      </div>
    </Screen>
  );
}

function List({ faq }: { faq: FaqItem[] }) {
  if (faq.length === 0) {
    return <EmptyState icons={[SearchIcon]} title={t.noResults} detail={t.noResultsDetail} />;
  }
  return (
    <Accordion variant="surface">
      {faq.map(({ id, question, answer }) => (
        <Accordion.Item key={id} id={id}>
          <Accordion.Heading level={2}>
            <Accordion.Trigger>
              <span className="min-w-0 flex-1 text-left">{question}</span>
              <Accordion.Indicator />
            </Accordion.Trigger>
          </Accordion.Heading>
          <Accordion.Panel>
            <Accordion.Body>
              <AppText className="text-muted">{answer}</AppText>
            </Accordion.Body>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
