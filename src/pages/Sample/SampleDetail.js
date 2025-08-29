import React from 'react';
import { IconButton, TextField, Grid, Button } from '@mui/material';
import { Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

/**
 * 
 * @param {Boolean} open true to open dialog false to close dialog
 * @param {Event} onClose event
 * @returns DialogBox
 */
const SampleDetailView = (props) => {
      return (
            <Dialog fullWidth open={props.open} maxWidth='md' sx={{ '& .MuiDialog-paper': { width: '50%', maxHeight: 435 } }}>
                  <DialogTitle>
                        Hello
                        <IconButton
                              aria-label="close"
                              onClick={props.onClose}
                              sx={{ position: 'absolute', right: 8, top: 12, color: (theme) => theme.palette.grey[500], }}>
                              <CloseIcon />
                        </IconButton>
                  </DialogTitle>
                  <DialogContent>
                        <Grid container direction="row" spacing={2}>
                              <Grid item md={3}>
                                    <TextField size='small' label='Name' fullWidth />
                              </Grid>
                              <Grid item md={3}>
                                    <TextField size='small' label='Name' fullWidth />
                              </Grid>
                              <Grid item md={3}>
                                    <TextField size='small' label='Phone' fullWidth></TextField>
                              </Grid>
                              <Grid item md={3}>
                                    <TextField size='small' label='Phone' fullWidth></TextField>
                              </Grid>
                              <Grid item md={6}>
                                    <TextField size='small' label='Email' fullWidth></TextField>
                              </Grid>
                              <Grid item md={6}>
                                    <TextField size='small' label='Email' fullWidth></TextField>
                              </Grid>
                        </Grid>
                  </DialogContent>
                  <DialogActions>
                        <Button variant='contained' onClick={props.onClose}>Close</Button>
                  </DialogActions>
            </Dialog>
      )
};
export default SampleDetailView;
