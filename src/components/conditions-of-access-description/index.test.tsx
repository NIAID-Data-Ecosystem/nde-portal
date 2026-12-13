import { render } from '@testing-library/react';

import { CONDITIONS_OF_ACCESS_DESCRIPTION } from '.';

describe('CONDITIONS_OF_ACCESS_DESCRIPTION', () => {
  it('reads the approved text', () => {
    const { container } = render(CONDITIONS_OF_ACCESS_DESCRIPTION);
    expect(container.textContent).toBe(
      'How the resource can be accessed. Open: The resource is freely available without access restrictions. Controlled: The resource may have conditions that limit access. Registered: The resource requires registration or authorization to access. Embargoed: Public access is restricted until publication. Varied: Access to the resource varies by record. Unknown: Conditions of access information was not found.',
    );
  });

  it('shows each access name in bold', () => {
    const { container } = render(CONDITIONS_OF_ACCESS_DESCRIPTION);
    const names = Array.from(container.querySelectorAll('strong')).map(
      el => el.textContent,
    );
    expect(names).toEqual([
      'Open:',
      'Controlled:',
      'Registered:',
      'Embargoed:',
      'Varied:',
      'Unknown:',
    ]);
  });
});
