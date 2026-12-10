import { Collapsible, FlexProps, Text } from '@chakra-ui/react';
import React, { useEffect, useState } from 'react';

import DOWNLOAD_METADATA_COPY from '../download-metadata-copy.json';

/*
 [COMPONENT INFO]: Disclaimer for large dataset downloads when a certain about of [timeDelay] has passed.
*/

interface DisclaimerProps extends FlexProps {
  isFetching: boolean;
  timeDelay?: number;
  message?: string;
}

export const Disclaimer: React.FC<DisclaimerProps> = ({
  isFetching,
  timeDelay = 5000,
  message = DOWNLOAD_METADATA_COPY.notes.largeDownload,
}) => {
  // Disclaimer for downloading large sets of metadata.
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  useEffect(() => {
    // Hide the disclaimer when not fetching
    if (!isFetching) {
      setShowDisclaimer(false);
      return;
    }

    // Set a timer to show the note after 5 seconds when fetching
    const timer = setTimeout(() => {
      setShowDisclaimer(true);
    }, timeDelay);

    return () => clearTimeout(timer); // Cleanup the timer
  }, [isFetching, timeDelay]);

  return (
    <Collapsible.Root open={isFetching && showDisclaimer}>
      <Collapsible.Content>
        <Text fontSize='xs' fontStyle='italic'>
          {message}
        </Text>
      </Collapsible.Content>
    </Collapsible.Root>
  );
};
