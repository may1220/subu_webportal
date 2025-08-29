import React from 'react';
import { useForm } from "react-hook-form";
import { TextField, Grid, Button, MenuItem } from '@mui/material';
import { Dialog, DialogContent } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useMetaData, useOffice } from '../../features';
import { useNoti } from '../../providers';
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from '../../components';

/**
 * 
 * @param {Boolean} open true to open dialog false to close dialog
 * @param {Event} onClose event
 * @returns DialogBox
 */
const EditOfficeDialog = (props) => {
      const { offices, updateOffice, fetchOfficeList } = useOffice();
      const { regionMeta } = useMetaData();
      const { showNoti } = useNoti();
      const office = offices.filter(item => item._id === props.selected._id)[0];
      const {
            register,
            handleSubmit,
            formState: { errors, isDirty },
            setValue,
            reset
      } = useForm();

      const onSubmit = (data) => {
            data._id = office._id;
            updateOffice(data).then(() => {
                  showNoti('Office Data is edited successfully!', 'success');
                  fetchOfficeList();
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
            }).finally(() => {
                  props.onClose();
            });
      }

      React.useEffect(() => {
            props.open && reset();
            setValue('region_id', office?.region_id)
      }, [props.open])

      return (
            <Dialog fullWidth open={props.open} scroll='paper' maxWidth='md' sx={{ '& .MuiDialog-paper': { width: '50%', height: 'auto' } }}>
                  <StyledDialogHeader title="Create New Office">
                        <StyledIconButton label="Close" onClick={props.onClose}>
                              <CloseIcon />
                        </StyledIconButton>
                  </StyledDialogHeader>
                  <DialogContent>
                        <Grid container direction="row" spacing={2} sx={{ p: 2 }}>
                              <Grid item md={12}>
                                    <TextField
                                          select
                                          size='small'
                                          fullWidth
                                          defaultValue={office?.region_id}
                                          label="Office Region"
                                          inputProps={register("region_id", {
                                                required: 'Office Region is required'
                                          })}
                                          error={errors?.region_id}
                                          helperText={errors?.region_id?.message}
                                    >
                                          {
                                                regionMeta.map((option) => (
                                                      <MenuItem key={option.id} value={option.id}>
                                                            {option.label}
                                                      </MenuItem>
                                                ))
                                          }
                                    </TextField>
                              </Grid>
                              <Grid item md={12}>
                                    <TextBox
                                          disabled
                                          label='Office Code'
                                          sx={{ minWidth: "100%" }}
                                          defaultValue={office?.office_code}
                                          inputProps={register('office_code')}
                                    />
                              </Grid>
                              <Grid item md={12}>
                                    <TextBox
                                          label='Office Name (MM)'
                                          sx={{ minWidth: "100%" }}
                                          defaultValue={office?.mm_name}
                                          error={errors?.mm_name}
                                          helperText={errors?.mm_name?.message}
                                          inputProps={register('mm_name')}
                                          {
                                          ...register('mm_name', {
                                                required: 'Myanmar name is required'
                                          })
                                          }
                                    />
                              </Grid>
                              <Grid item md={12}>
                                    <TextBox
                                          label='Office Name (EN)'
                                          sx={{ minWidth: "100%" }}
                                          defaultValue={office?.en_name}
                                          error={errors?.en_name}
                                          helperText={errors?.en_name?.message}
                                          inputProps={register('en_name')}
                                          {
                                          ...register('en_name', {
                                                required: 'English name is required'
                                          })
                                          }
                                    />
                              </Grid>
                              <Grid item md={12}>
                                    <TextBox
                                          label='Office Location'
                                          sx={{ minWidth: "100%" }}
                                          error={errors?.location}
                                          defaultValue={office?.location}
                                          helperText={errors?.location?.message}
                                          inputProps={register('location')}
                                          {
                                          ...register('location', {
                                                required: 'Location is required'
                                          })
                                          }
                                    />
                              </Grid>
                              <Grid item md={12}>
                                    <TextBox
                                          label='Customer Service Phone No'
                                          sx={{ minWidth: "100%" }}
                                          defaultValue={office?.cs_phone_no}
                                          error={errors?.cs_phone_no}
                                          helperText={errors?.cs_phone_no?.message}
                                          inputProps={register('cs_phone_no')}
                                          {
                                          ...register('cs_phone_no', {
                                                required: 'Customer Service Phone No is required'
                                          })
                                          }
                                    />
                              </Grid>
                        </Grid>
                  </DialogContent>
                  <StyledDialogAction>
                        <Button variant='outlined' onClick={props.onClose}>Close</Button>
                        <Button variant='contained' disabled={!isDirty} onClick={handleSubmit(onSubmit)}>Update</Button>
                  </StyledDialogAction>
            </Dialog>
      )
};
export default EditOfficeDialog;
