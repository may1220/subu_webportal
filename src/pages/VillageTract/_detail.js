import React from 'react';
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Close } from '@mui/icons-material';
import { Button, Dialog, DialogContent } from '@mui/material';
import { Box } from '@mui/system';
import { LoadingButton, StyledDialogAction, StyledDialogHeader, LocationFormField, StyledIconButton, TextBox } from '../../components';
import { useForm } from 'react-hook-form';
import { useMetaData, useNewRows, useVillageTract } from '../../features';

const validationSchema = yup.object().shape({
      en_name: yup.string().required("English name is required!"),
      mm_name: yup.string().required("Myanmar name is required!"),
      mimu_code: yup.string().required("Myanmar name is required!"),
      region: yup.object().required("Region is required!"),
      township: yup.object().required("Township is required!"),
});

/**
 * 
 * @param {Array} dialogProps structure should be > `{isOpen: boolean, mode: 'create/edit/view', data: {code, mm_name, en_name} }`
 * @param {Event} handleClose
 * @returns 
 */
const VillageTractDetail = (props) => {
      const { isOpen, mode, data } = props.dialogProps;
      const { addVillageTract, editVillageTract, apiAction, refreshDialogState } = useVillageTract();
      const { regionMeta, townshipMeta } = useMetaData();
      const { addNewRow } = useNewRows();
      // const [ villageTract, setVillageTract ] = useState({});

      const dataSchema = {
            // This style will be needed in Forms with both create and edit view
            region: regionMeta.filter(rig => rig.id == data?.region_id)[0] ?? null,
            township: townshipMeta.filter(tsp => tsp.id == data?.township_id)[0] ?? null,
            en_name: data?.en_name ?? '',
            mm_name: data?.mm_name ?? '',
            mimu_code: data?.mimu_code ?? ''
      };

      const { control, register, formState: { errors, isDirty }, setValue, handleSubmit, setError, reset } = useForm({
            mode: 'onblur',
            defaultValues: dataSchema,
            resolver: yupResolver(validationSchema),
            values: dataSchema
      });

      // handling submitted data base on the mode (create, view or edit)
      function handleOnSubmit(vtData) {
            const _data = {
                  _id: data?._id ?? null,
                  region_id: vtData?.region?.id,
                  township_id: vtData?.township?.id,
                  en_name: vtData?.en_name.trim(),
                  mm_name: vtData?.mm_name.trim(),
                  mimu_code: vtData?.mimu_code.trim(),
            }
            if (isDirty) {
                  if (mode == 'view') {
                        handleOnClose()
                  } else if (mode == 'create') {
                        addVillageTract(_data).then((id) => {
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
                        editVillageTract(_data).then(() => {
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
                  // if(mode === 'edit'){
                  //       handleLocationSelected({region: })
                        // setVillageTract(data)
                  // } 
            }
      }, [isOpen]);

      return (
            <Dialog open={isOpen} fullWidth={true} maxWidth={'sm'} >

                  {/* Dialog Header Area */}
                  <StyledDialogHeader title={mode == 'create' ? 'Create New Village Tract' : data.code} isLoading={apiAction.isLoading}>
                        <StyledIconButton label='Close' onClick={handleOnClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>

                  {/* Dialog Content Area */}
                  <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              <form>
                              <LocationFormField
                                    fields={['region', 'township']}
                                    control={control}
                                    errors={errors}
                                    setValue={setValue}
                                    disable={mode == 'view' ? true : false}
                              />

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
                  <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                        <Button variant='outlined' onClick={handleOnClose}>
                              Cancel
                        </Button>
                        {
                              mode !== 'view' &&
                              <LoadingButton
                                    isLoading={apiAction.isLoading}
                                    label= {mode == 'create' ? 'Create' : 'Update'}
                                    onClick={handleSubmit(handleOnSubmit)}
                                    loadingIconSize={20}
                              />}
                  </StyledDialogAction>

            </Dialog>
      )
}

export default VillageTractDetail;