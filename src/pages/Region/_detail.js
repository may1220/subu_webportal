import React from 'react';
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Close } from '@mui/icons-material';
import { Button, Dialog, DialogContent } from '@mui/material';
import { Box } from '@mui/system';
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from '../../components';
import { useForm } from 'react-hook-form';
import { useNewRows, useRegion } from '../../features';


const validationSchema = yup.object().shape({
      mm_name: yup.string().required("Myanmar name is required!"),
      en_name: yup.string().required("English name is required!"),
      mimu_code: yup.string().required("MIMU Code is required!"),
});

/**
 * 
 * @param {Array} dialogProps structure should be > `{isOpen: boolean, mode: 'create/edit/view', data: {code, mm_name, en_name} }`
 * @param {Event} handleClose
 * @returns 
 */
const RegionDetail = (props) => {
      const { isOpen, mode, data } = props.dialogProps;
      const { dialogStates, addRegion, editRegion, refreshDialogState } = useRegion();
      const { addNewRow } = useNewRows();
      const { register, formState: { errors, isDirty }, handleSubmit, setError } = useForm({
            mode: 'onblur',
            defaultValues: { code: '', en_name: '', mm_name: '', mimu_code: '' },
            resolver: yupResolver(validationSchema),
            values: data
      });

      // handling submitted data base on the mode (create, view or edit)
      function handleOnSubmit(region) {
            if (isDirty) {
                  if (mode == 'view') {
                        handleOnClose()
                  } else if (mode == 'create') {
                        addRegion(
                              { mm_name: region.mm_name, en_name: region.en_name, mimu_code: region.mimu_code }
                        ).then((id) => {
                              addNewRow(id)
                              handleOnClose()
                        }).catch(err => {
                              if(err.data) {
                                    Object.entries(err.data).forEach(([fieldName, message]) => {
                                          setError(fieldName, {type: 'custom', message});
                                    })
                              }
                        })
                  } else if (mode == 'edit') {
                        editRegion(
                              { id: data._id, mm_name: region.mm_name, en_name: region.en_name, mimu_code: region.mimu_code }
                        ).then(() => {
                              handleOnClose()
                        }).catch(err => {
                              if(err.data){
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
            refreshDialogState();
      }, [isOpen]);

      return (
            <Dialog open={isOpen} fullWidth={true} maxWidth={'sm'} >

                  {/* Dialog Header Area */}
                  <StyledDialogHeader title={mode == 'create' ? 'Create New Region' : data.code} isLoading={dialogStates.isLoading}>
                        <StyledIconButton label='Close' onClick={handleOnClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>

                  {/* Dialog Content Area */}
                  <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <form>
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
                              <Button variant='contained' onClick={handleSubmit(handleOnSubmit)}>
                                    {mode == 'create' ? 'Create' : 'Update'}
                              </Button>}
                  </StyledDialogAction>

            </Dialog>
      )
}

export default RegionDetail;