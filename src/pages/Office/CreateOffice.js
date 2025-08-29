import React, { useEffect } from 'react';
import { TextField, Grid, Button } from '@mui/material';
import { Dialog, DialogContent } from '@mui/material';

import { useForm } from "react-hook-form";
import { useNewRows, useOffice } from '../../features';
import { useNoti } from "../../providers";
import { LoadingButton, LocationSelector, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from "../../components";
import { Close } from "@mui/icons-material";

/**
 * 
 * @param {Boolean} open true to open dialog false to close dialog
 * @param {Event} onClose event
 * @returns DialogBox
 */
const CreateOfficeDialog = (props) => {
      const { showNoti } = useNoti();
      const { addNewRow } = useNewRows();
      const { addOffice, fetchOfficeList, dialogStates, refreshDialogState } = useOffice();
      const {
            register,
            handleSubmit,
            formState: { errors },
            setValue,
            setError,
            reset
      } = useForm();

      const handleLocationSelected = (location) => {
            const { region } = location;
            setValue('region_id', region?.id ?? null);
      }

      const handleOnClose = () => {
            props.onClose();
      }

      const onSubmit = (data) => {
            addOffice(data).then((office) => {
                  let id = office._id ?? null;
                  addNewRow(id);
                  showNoti('New Office is created successfully!', 'success');
                  fetchOfficeList();
                  handleOnClose();
            }).catch(err => {
                  if (err.data) {
                        Object.entries(err.data).forEach(([fieldName, message]) => {
                              setError(fieldName, { type: 'custom', message });
                        })
                  }
            })
      }

      useEffect(() => {
            if (props.open) {
                  reset();
                  refreshDialogState();
            }
      }, [props.open]);

      return (
            <Dialog fullWidth open={props.open} scroll='paper' maxWidth='md' sx={{ '& .MuiDialog-paper': { width: '50%', height: 'auto' } }}>
                  <StyledDialogHeader title="Create New Office">
                        <StyledIconButton label="Close" onClick={props.onClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>
                  <DialogContent>
                        <Grid container component="form" direction="row" spacing={2}>
                              <Grid item md={12}>
                                    <LocationSelector
                                          selectedlocation={(val) => handleLocationSelected(val)}
                                          option={1}
                                          errMsg={errors.region_id?.message}
                                    />

                                    {/* Hidden props (region) */}
                                    <TextField
                                          sx={{ display: 'none' }}
                                          {
                                          ...register('region_id', {
                                                required: 'Region is required'
                                          })
                                          }
                                    />
                              </Grid>
                              <Grid item md={12}>
                                    <TextBox
                                          label='Office Code'
                                          sx={{ minWidth: "100%" }}
                                          error={errors?.office_code}
                                          helperText={errors?.office_code?.message}
                                          inputProps={register('office_code')}
                                          {
                                          ...register('office_code', {
                                                required: 'Office Code is required'
                                          })
                                          }
                                    />
                              </Grid>
                              <Grid item md={12}>
                                    <TextBox
                                          label='Office Name (MM)'
                                          sx={{ minWidth: "100%" }}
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
                  <StyledDialogAction isError={dialogStates.isError} errMsg={dialogStates.errorMessage}>
                        <Button onClick={props.onClose} variant="outlined">Cancel</Button>
                        <LoadingButton
                                    isLoading={dialogStates.isLoading}
                                    label= "Submit"
                                    onClick={handleSubmit(onSubmit)}
                                    loadingIconSize={20}
                              />
                  </StyledDialogAction>
            </Dialog>
      )
};
export default CreateOfficeDialog;
