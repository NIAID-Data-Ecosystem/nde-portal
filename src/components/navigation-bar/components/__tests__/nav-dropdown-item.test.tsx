import React from 'react';
import { FaCircleUser } from 'react-icons/fa6';
import { fireEvent, render, screen } from 'src/__tests__/utils/render';

import { NavDropdownItem } from '../nav-dropdown-item';

describe('NavDropdownItem', () => {
  it('renders toggle mode and calls onClick', () => {
    const onClick = jest.fn();
    const { rerender } = render(
      <NavDropdownItem
        label='Tools'
        description='Developer tools'
        onClick={onClick}
        isOpen={false}
      />,
    );

    // A stable name, with the state in aria-expanded.
    const openButton = screen.getByRole('button', { name: 'Tools' });
    expect(openButton).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(openButton);
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByText('Developer tools')).toBeInTheDocument();

    rerender(
      <NavDropdownItem
        label='Tools'
        description='Developer tools'
        onClick={onClick}
        isOpen={true}
      />,
    );
    expect(screen.getByRole('button', { name: 'Tools' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('renders link mode including external attributes and icon labels', () => {
    render(
      <NavDropdownItem
        label='Docs'
        href='https://example.org/docs'
        isExternal={true}
        description='Read docs'
        icon={FaCircleUser}
      />,
    );

    const link = screen.getByRole('link', { name: /docs/i });
    // The new-tab hint is part of the link's name.
    expect(link).toHaveAccessibleName(/\(opens in new tab\)/);
    expect(link).toHaveAttribute('href', 'https://example.org/docs');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('Read docs')).toBeInTheDocument();
  });

  it('renders internal link mode without external attributes', () => {
    render(<NavDropdownItem label='About' href='/about' isExternal={false} />);

    const link = screen.getByRole('link', { name: /about/i });
    expect(link).toHaveAttribute('href', '/about');
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });
});
