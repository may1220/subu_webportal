import React from 'react';
import { CircularProgress } from '@mui/material';
import { Box } from '@mui/system';

const style = {
      root: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
            backgroundColor: '#0004',
            borderRadius: 8,
            width: '100%',
            height: '100%',
            zIndex: 100,
      }
}

const ProgressOverlay = (props) => {
      return (
            <Box sx={style.root} style={{ display: props.show ? 'flex' : 'none' }}>
                  <CircularProgress color={'secondary'} />
            </Box>
      )
};

export default ProgressOverlay;