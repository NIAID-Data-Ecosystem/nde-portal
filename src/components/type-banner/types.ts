import { FlexProps } from '@chakra-ui/react';
import { FormattedResource } from 'src/utils/api/types';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';

export interface TypeBannerProps extends FlexProps {
  label: string;
  type?: APIResourceType | 'Disease' | 'ProgramCollection';
  isNiaidFunded?: boolean;
  creativeWorkStatus?: FormattedResource['creativeWorkStatus'];
  // Renders the "Program Collection" label with cyan styling instead of the
  // type's default treatment. Has no effect unless SHOW_PROGRAM_RESOURCE_UI is
  // enabled.
  isProgramCollection?: boolean;
}
