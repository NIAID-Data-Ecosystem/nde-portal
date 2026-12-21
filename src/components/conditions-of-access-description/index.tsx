import { Fragment } from 'react';
import { formatConditionsOfAccess } from 'src/utils/formatting/formatConditionsOfAccess';
import FORMATTING_COPY from 'src/utils/formatting/formatting-copy.json';

const COPY = FORMATTING_COPY.conditionsOfAccess;

/*
Hover description for the /search Conditions of Access filter. (The home
table's uses the ResourceCatalog schema text instead: see its helpers.)
It lists each access type with the same definitions the access badges show,
under the names the filter options show (formatConditionsOfAccess), so the
menu, the options and the badges agree. Each name is bold. An approved
exception to schema precedence: the schema abstract uses other names
(Restricted, Closed) for the same values (developer, 2026-12-10, 2026-12-13).
*/
export const CONDITIONS_OF_ACCESS_DESCRIPTION = (
  <>
    {COPY.descriptionIntro}
    {Object.entries(COPY.descriptions).map(([access, description]) => (
      <Fragment key={access}>
        {' '}
        <strong>{formatConditionsOfAccess(access)}:</strong> {description}
      </Fragment>
    ))}
  </>
);
