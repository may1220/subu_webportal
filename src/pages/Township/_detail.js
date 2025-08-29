import React from 'react';
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Close } from '@mui/icons-material';
import { Button, Dialog, DialogContent } from '@mui/material';
import { Box } from '@mui/system';
import { Dropdown, LoadingButton, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from '../../components';
import { useForm } from 'react-hook-form';
import { useMetaData, useNewRows, useTownship } from '../../features';

const validationSchema = yup.object().shape({
      en_name: yup.string().required("English name is required!"),
      mm_name: yup.string().required("Myanmar name is required!"),
      region_id: yup.string().required("Region is required!")
});

/**
 * 
 * @param {Array} dialogProps structure should be > `{isOpen: boolean, mode: 'create/edit/view', data: {code, mm_name, en_name} }`
 * @param {Event} handleClose
 * @returns 
 */
const TownshipDetail = (props) => {
      const { isOpen, mode, data } = props.dialogProps;
      const { addNewTownship, editTownship, dialogStates, refreshDialogState } = useTownship();
      const { regionMeta } = useMetaData();
      const { addNewRow } = useNewRows();

      const { register, formState: { errors, isDirty }, setValue, handleSubmit, setError, reset } = useForm({
            mode: 'onblur',
            defaultValues: { en_name: '', mm_name: '', region_id: '' },
            resolver: yupResolver(validationSchema),
            values: data
      });
      // handling submitted data base on the mode (create, view or edit)
      function handleOnSubmit(data) {
            if (isDirty) {
                  if (mode == 'view') {
                        handleOnClose()
                  } else if (mode == 'create') {
                        addNewTownship({ 
                              mm_name: data.mm_name, 
                              en_name: data.en_name, 
                              region_id: data.region_id ,
                              mimu_code: data.mimu_code
                        }).then((id) => {
                              addNewRow(id);
                              handleOnClose();
                        }).catch(err => {
                              if(err.data) {
                                    Object.entries(err.data).forEach(([fieldName, message]) => {
                                          setError(fieldName, {type: 'custom', message});
                                    })
                              }
                        })
                  } else if (mode == 'edit') {
                        // handleOnClose()
                        editTownship({
                              _id: data._id,
                              mm_name: data.mm_name, 
                              en_name: data.en_name, 
                              region_id: data.region_id ,
                              mimu_code: data.mimu_code
                        }).then((id) => {
                              addNewRow(id);
                              handleOnClose();
                        }).catch(err => {
                              if(err.data) {
                                    Object.entries(err.data).forEach(([fieldName, message]) => {
                                          setError(fieldName, {type: 'custom', message});
                                    })
                              }
                        })
                  }
            } else {
                  handleOnClose()
            }
      }

      // handling when close form
      function handleOnClose() {
            props.handleClose();
      }

      React.useEffect(() => {
            if(!isOpen) {
                  reset();
                  refreshDialogState();
            }
      }, [isOpen]);

      return (
            <Dialog open={isOpen} fullWidth={true} maxWidth={'sm'} >

                  {/* Dialog Header Area */}
                  <StyledDialogHeader title={mode == 'create' ? 'Create New Township' : data.code} isLoading={dialogStates.isLoading}>
                        <StyledIconButton label='Close' onClick={handleOnClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>

                  {/* Dialog Content Area */}
                  <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <form>
                                    <Dropdown
                                          label='Region' placeholder="Select region ..."
                                          dataSource={regionMeta}
                                          errMsg={errors.region_id?.message}
                                          iniValue={data.region_val}
                                          selectedOption={val => setValue('region_id', val?.id ?? null, { shouldValidate: false, shouldDirty: true })} />

                                    <TextBox
                                          label="Name [MM]"
                                          sx={{ minWidth: "100%" }}
                                          error={errors?.mm_name ? true : false}
                                          helperText={errors?.mm_name?.message}
                                          inputProps={register('mm_name')}
                                    />
                                    <TextBox
                                          label="Name [EN]"
                                          sx={{ minWidth: "100%" }}
                                          error={errors?.en_name ? true : false}
                                          helperText={errors?.en_name?.message}
                                          inputProps={register('en_name')}
                                    />
                                    <TextBox
                                          label="MIMU Code"
                                          sx={{ minWidth: "100%" }}
                                          error={errors?.mimu_code ? true : false}
                                          helperText={errors?.mimu_code?.message}
                                          inputProps={register('mimu_code')}
                                    />
                              </form>
                        </Box>
                  </DialogContent>

                  {/* Dialog Action Area */}
                  <StyledDialogAction isError={dialogStates.isError} errMsg={dialogStates.errorMessage}>
                        <Button variant='outlined' onClick={handleOnClose}>
                              Cancel
                        </Button>
                        {
                              mode !== 'view' &&
                              <LoadingButton
                                    isLoading={dialogStates.isLoading}
                                    label= {mode == 'create' ? 'Create' : 'Update'}
                                    onClick={handleSubmit(handleOnSubmit)}
                                    loadingIconSize={20}
                              />}
                  </StyledDialogAction>

            </Dialog>
      )
}

export default TownshipDetail;