import React from 'react';
import { Box } from '@mui/material';
import { ReadOnlyTextBox, SessionBox, SessionBoxContent } from '../../components';
import { useLocation } from 'react-router';

/**
 * 
 * @returns DialogBox
 */
const OfficeDetailPage = () => {
      const location = useLocation();
      const { data } = location.state;

      return (
            <SessionBox >
                  <SessionBoxContent>
                        <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', mt: 4, mb: 0, columnGap: 2, rowGap: 5 }}>
                              <ReadOnlyTextBox label={'Office Code'} value={data.office_code ?? '-'} />
                              <ReadOnlyTextBox label={'Office Name (EN)'} value={data.en_name ?? '-'} />
                              <ReadOnlyTextBox label={'Office Name (MM)'} value={data.mm_name ?? '-'} />
                              <ReadOnlyTextBox label={'Office Region'} value={data.region_mm ?? '-'} />
                              <ReadOnlyTextBox label={'Office Location'} value={data.location ?? '-'} />
                              <ReadOnlyTextBox label={'Customer Service Phone No'} value={data.cs_phone_no ?? '-'} />
                              <ReadOnlyTextBox label={'Created At'} value={data.created_at ?? '-'} />
                              <ReadOnlyTextBox label={'Updated At '} value={data.updated_at ?? '-'} />
                        </Box>
                  </SessionBoxContent>
            </SessionBox>
      )
};

export default OfficeDetailPage;