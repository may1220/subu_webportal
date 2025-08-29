import React from 'react';
import { Card, Divider, Typography, IconButton, Box } from '@mui/material';
import ProgressOverlay from '../Progress/ProgressOverlay';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const style = {
      root: {
            // position: 'relative',
            width: '100%',
            flexGrow: 1,
            backgroundColor: 'background.default'
      },
      wrapper: {
            display: 'flex',
            flexDirection: 'column',
            flexWrap: 'no-wrap',
            alignItems: 'center',
            justifyContent: 'flex-start',
            padding: 5
      },
      card: {
            minHeight: 220,
            width: '100%',
            backgroundColor: 'background',
            marginBottom: 30,

      },
      header: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            width: '100%',
            height: 56,
            backgroundColor: 'background',
            padding: '12px 16px 8px 16px',
      },
}

/**
 * # CardBox
 * @param {*} width 
 * @param {*} isLoading
 * @param {*} height
 * @param {*} disableHeader
 * @param {*} title
 * @returns CardBox
 */
const CardBox = (props) => {
      return (
            <Box sx={style.root} style={{ width: props.width ? props.width : '100%' }}>
                  <ProgressOverlay show={props.isLoading} />
                  <Card sx={style.card} style={{ height: props.height }} elevation={1} >
                        {
                              !props.disableHeader
                                    ? <Box sx={style.header} >
                                          <Typography variant={'h6'} color={'text.primary'}>{props.title}</Typography>
                                          <Box sx={{ flexGrow: 1 }} />
                                          <IconButton size="large">
                                                <MoreVertIcon />
                                          </IconButton>
                                    </Box>
                                    : null
                        }

                        <Divider />

                        <Box sx={style.wrapper} >
                              {props.children}
                        </Box>

                  </Card>
            </Box>
      );
};

export default CardBox;