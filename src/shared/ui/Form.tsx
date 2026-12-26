import type { FormEvent, PropsWithChildren, ReactNode } from 'react';

interface Props extends PropsWithChildren {
  /** Without it, the content is not a form but keeps the same spacing. */
  onSubmit?: () => void;
  /** An `ActionBar`, inside the form so that its button also submits it. */
  bar?: ReactNode;
}

/** Form content. The Enter key submits it, like the main button. */
export function Form({ onSubmit, bar, children }: Props) {
  const content = <div className="page flex flex-col gap-5 pt-5 pb-12">{children}</div>;
  if (!onSubmit) {
    return (
      <>
        {content}
        {bar}
      </>
    );
  }
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <form onSubmit={submit} noValidate className="flex grow flex-col">
      {content}
      {bar}
    </form>
  );
}
