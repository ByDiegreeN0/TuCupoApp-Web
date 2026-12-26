import { render, screen } from '@testing-library/react';

import { PersonAvatar } from './PersonAvatar';

it('shows the initials again when the photo is removed', () => {
  const { rerender } = render(
    <PersonAvatar name="Andrés Molina" photo="https://example.com/photo.jpg" />,
  );
  rerender(<PersonAvatar name="Andrés Molina" photo={null} />);
  expect(screen.getByText('AM')).toBeInTheDocument();
});
