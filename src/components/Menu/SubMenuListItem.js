import React from 'react';
import { ListItemButton, ListItemIcon, ListItemText, Tooltip } from '@mui/material';

const SubMenuListItem = (props) => {
      return (
            <Tooltip title={props.title} placement="right">
                  <ListItemButton onClick={props.onClick} sx={{ height: 56 }}>
                        <ListItemIcon>
                              {props.icon}
                        </ListItemIcon>
                        <ListItemText
                              primary="Project Overview"
                              primaryTypographyProps={{
                                    color: 'primary',
                                    fontWeight: 'medium',
                                    variant: 'body1',
                              }} />
                  </ListItemButton>
            </Tooltip>
      );
}

export default SubMenuListItem;
