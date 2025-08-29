import React from 'react';
import { Box } from '@mui/system';
import { Container, Divider, Typography } from '@mui/material';
import { BreadCrumb } from '../components';

const root_layout = {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
};


const PageLayout = ({ title, tabs, noPaddingTop, children }) => {
      return (
            <>
                  <Box id='root_right_layout_topnav_session' sx={root_layout}>
                        {/* Page Title */}
                        {title === null
                              ? null
                              : <Typography sx={{
                                    fontSize: 32,
                                    fontWeight: 600,
                                    pl: '24px',
                                    color: 'text.primary',
                                    m: 0,
                                    // m: '4 0 0 0',
                                    bgcolor: 'background.default'
                              }}>
                                    {title}
                              </Typography>
                        }

                        <Box id='root_right_layout_topnav_session_tabs' sx={{ pl: 2, bgcolor: 'background.default' }}>
                              {tabs}
                        </Box>

                        <Divider />
                  </Box>
                  <Box sx={{ display: 'flex', flexGrow: 1, width: '100%', overflow: 'auto' }}>
                        <Container id='root_right_layout_content_session_container' maxWidth={false} sx={{ height: '100%', paddingTop: noPaddingTop ? '0px' : '0px', width: "1300px", maxWidth: '1300px' }}   >
                              <BreadCrumb />
                              {children}
                        </Container>
                  </Box>
            </ >
      )
}


export default PageLayout;
