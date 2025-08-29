import { Button, Dialog, DialogContent, TextField } from "@mui/material";
import { Box } from '@mui/system';
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Dropdown from '../../components/Inputs/Dropdown';
import { LoadingButton, LocationSelector, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from "../../components";
import { useCommittee, useMetaData, useNewRows, useUser } from "../../features";
import { Close } from "@mui/icons-material";

/**
 * ## Committee create dialog form
 * @param {Boolean} isOpen if true, dialog is shown
 * @param {Function} handleClose Callback function to close dialog
 * @param {Function} onCreateSuccess Callback function on create success
 */
const CreateCommittee = (props) => {
      const { userData } = useUser();
      const office =  {
            id: userData.office_id,
            label: userData.office
      }; 

      const { addCommittee, apiAction, refreshDialogState } = useCommittee();
      const { addNewRow } = useNewRows();
      const [dataSource, setDataSource] = useState([]);
      const { officeMeta, refreshMetaData } = useMetaData();
      const {
            register,
            handleSubmit,
            getValues,
            reset,
            setValue,
            setError,
            formState: { errors }
      } = useForm({ mode: 'onChange' });

      useEffect(() => {
            if(props.isOpen){
                  reset();
                  refreshDialogState();
            }
      }, [props.isOpen]);

      useEffect(() => {
            refreshMetaData(['office']);
      }, []);

      const onSubmit = (data) => {
            addCommittee(data).then((id) => {
                  addNewRow(id);
                  props.handleClose();
                  props.onCreateSuccess();
            }).catch(errors => {
                  if (errors.data) {
                        Object.entries(errors.data).forEach(([fieldName, message]) => {
                              setError(fieldName, { type: 'custom', message });
                        })
                  }
            })
      }

      const getOfficeListByLocationFunc = (region_id) => {
            setDataSource(officeMeta.filter((d) => d.connected_region === region_id));
      }

      const onLocationSelected = ({ region, township, villageTract, village }) => {
            setValue('region_id', region?.id ?? null);
            setValue('township_id', township?.id ?? null);
            setValue('village_tract_id', villageTract?.id ?? null);
            setValue('village_id', village?.id ?? null);
            getOfficeListByLocationFunc(region?.id ?? '');
            // getOfficeListByLocation(region?.id ?? '').then(offices => {
            //       setDataSource(offices.map(item => ({ ...item, label: item.mm_name })));
            // }).catch(err => {
            //       console.error(err);
            // });
      }


      const onOfficeSelect = (office) => {
            setValue('office_id', office?.id || null, { shouldValidate: false });
      }


      return (
            <Dialog open={props.isOpen} maxWidth="100%">
                  <StyledDialogHeader title="Create New Committee">
                        <StyledIconButton label="Close" onClick={props.handleClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>
                  <DialogContent>
                        <Box
                              sx={{ width: { sm: 250, md: 500, lg: 600 } }}
                              component="form"
                              noValidate
                              autoComplete="off"
                        >

                              <LocationSelector 
                                    option={4} 
                                    selectedlocation={onLocationSelected}
                                    errMsg={errors.region_id?.message}
                              />
                              {/* hidden */}


                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('region_id', {
                                          required: 'Region is required'
                                    })
                                    }
                              />
                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('township_id', {
                                          required: 'Township is required',
                                    })
                                    }
                              />
                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('village_tract_id', {
                                          required: 'Village tract is required',
                                    })
                                    }
                              />
                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('village_id', {
                                          required: 'Village is required',
                                    })
                                    }
                              />
                              {/* hidden */}

                              <Dropdown 
                                    dataSource={dataSource} 
                                    placeholder="Select connected office" 
                                    iniValue={office}
                                    selectedOption={onOfficeSelect}
                                    errMsg={errors.office_id?.message}
                                    readOnly={true}
                              />

                              {/* hidden */}

                              <TextField
                                    sx={{ display: 'none' }}
                                    {
                                    ...register('office_id', {
                                          required: 'Connected office is required',
                                    })
                                    }
                              />

                              {/* hidden */}


                              <TextBox
                                    label="Committee name (MM)*"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.mm_committee_name)}
                                    helperText={errors.mm_committee_name?.message ?? ''}
                                    inputProps={register('mm_committee_name')}
                                    {
                                    ...register('mm_committee_name', {
                                          required: 'Commitee name in Myanmar is required',
                                          pattern: {
                                                value: /^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u,
                                                message: 'Insert only normal character'
                                          }
                                    })
                                    }
                              />
                              <TextBox
                                    label="Committee name (EN)*"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.en_committee_name)}
                                    helperText={errors.en_committee_name?.message ?? ''}
                                    inputProps={register('en_committee_name')}
                                    {
                                    ...register('en_committee_name', {
                                          required: 'Committee name in english is required',
                                          pattern: {
                                                value: /^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u,
                                                message: 'Insert only normal character'
                                          }
                                    })
                                    }
                              />

                              <TextBox
                                    label="Phone number (as username) *"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.phone_no)}
                                    helperText={errors.phone_no?.message ?? ''}
                                    inputProps={register('phone_no')}
                                    {
                                    ...register('phone_no', {
                                          required: 'Phone number is required',
                                          pattern: {
                                                value: /^(09|01)[0-9]{8,11}$/,
                                                message: 'Invalid phone number'
                                          }
                                    })
                                    }
                              />
                              <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '1fr 1fr' }, gap: '10px' }}>
                                    <TextBox
                                          label="Pin code*"
                                          type="number"
                                          sx={{ minWidth: "100%" }}
                                          error={Boolean(errors.pin_code)}
                                          helperText={errors.pin_code?.message ?? ''}
                                          inputProps={register('pin_code')}
                                          {
                                          ...register('pin_code', {
                                                required: 'Pin code is required',
                                                pattern: {
                                                      value: /^[0-9]{6}$/,
                                                      message: 'Pin code must be number and have 6 digits long'
                                                }
                                          })
                                          }
                                    />
                                    <TextBox
                                          label="Confirm pin code*"
                                          type="number"
                                          sx={{ minWidth: "100%" }}
                                          error={Boolean(errors.confirm_pin_code)}
                                          helperText={errors.confirm_pin_code?.message ?? ''}
                                          inputProps={register('confirm_pin_code')}
                                          {
                                          ...register('confirm_pin_code', {
                                                required: 'Confirm pin code is required',
                                                pattern: {
                                                      value: /^[0-9]{6}$/,
                                                      message: 'Pin code must be number and have 6 digits long'
                                                },
                                                validate: {
                                                      isSameWithPin: (value) => value == getValues('pin_code') ? true : 'Pin does not match'
                                                }
                                          })
                                          }
                                    />
                              </Box>
                        </Box>
                  </DialogContent>
                  <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                        <Button onClick={props.handleClose} variant="outlined">Cancel</Button>
                        <LoadingButton
                              isLoading={apiAction.isLoading}
                              label="Submit"
                              onClick={handleSubmit(onSubmit)}
                              loadingIconSize={20}
                        />
                  </StyledDialogAction>
            </Dialog>
      )
}

export default CreateCommittee;