import React from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Checkbox, Dialog, DialogContent, FormControlLabel, FormGroup, FormHelperText, FormLabel, TextField } from "@mui/material";
import { Close } from '@mui/icons-material';
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, LoadingButton, TextBox } from "../../components";
import { Box } from "@mui/system";
import { useForm } from "react-hook-form";
import { useAppVersion } from "../../features";
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';


const validationSchema = yup.object().shape({
      app_name: yup.string(),
      os_type: yup.string(),
      version_name: yup
            .string()
            // .matches(/\d.\d.\d/, 'Invalid format! Eg. 0.0.1 ')
            .required("Version is required!"),
      build_number: yup
            .string()
            .matches(/^\d+$/, 'Invalid! Must be an integer.')
            .required("Build number is required!"),
      direct_download_link: yup.string().required("Region is required!"),
      store_download_link: yup.string().required("Region is required!"),
      is_force_update: yup.string().required("Region is required!"),
      change_log: yup.string().required("Region is required!"),
});

/**
 * @param {Boolean} isOpen
 * @param {Object} versionInfo
 * @param {Function} handleClose
 * @param {String} mode Mode < edit | view >
 * @returns 
 */
const AppVersionAction = ({ isOpen, versionInfo, handleClose, mode }) => {
      const { register, handleSubmit, setValue, formState: { errors, isDirty } } = useForm({
            resolver: yupResolver(validationSchema),
            defaultValues: versionInfo,
            values: versionInfo
      });

      const { updateAppVersionInfo, apiAction, refreshDialogState } = useAppVersion();

      const onChangeLogChange = (data) => {
            setValue('change_log', data, { shouldDirty: true, shouldValidate: true });
      }

      const onSubmit = (data) => {
            // ** Download link need to pack since it is keeped in array.
            updateAppVersionInfo(versionInfo._id, data).then(() => {
                  handleClose();
            });
      }

      React.useEffect(() => {
            if(isOpen){
                refreshDialogState();
            }
        }, [isOpen]);

      return (
            (versionInfo && mode) &&
            <Dialog open={isOpen} fullWidth maxWidth="md">
                  <StyledDialogHeader title={`${mode == "edit" ? "Edit App Version Info" : versionInfo.app_name + ' | ' + versionInfo.os_type.toUpperCase()}`}>
                        <StyledIconButton label="Close" onClick={handleClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>

                  <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }} component="form">

                              <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }} >
                                    <TextBox
                                          label='Version'
                                          errMsg={errors?.version_name}
                                          InputProps={register('version_name', { required: 'Version is required' })} />
                                    <TextBox
                                          label='Build Number'
                                          errMsg={errors?.build_number}
                                          InputProps={{ ...register('build_number', { required: 'Build number is required' }) }} />
                              </Box>

                              <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }} >
                                    <TextBox
                                          label='Direct Download Link'
                                          errMsg={errors?.direct_download_link}
                                          InputProps={{ ...register("direct_download_link"), readOnly: mode == 'view' }} />
                                    <TextBox
                                          label='Store Download Link'
                                          errMsg={errors?.store_download_link}
                                          InputProps={{ ...register("store_download_link"), readOnly: mode == 'view' }} />
                              </Box>

                              <FormGroup>
                                    <FormControlLabel
                                          control={<Checkbox defaultChecked={versionInfo.is_force_update ?? false} />}
                                          label="Force Update"
                                          {...register('is_force_update')}
                                          disabled={mode == 'view'}
                                    />
                              </FormGroup>

                              <FormGroup>
                                    <FormLabel>Change Log</FormLabel>
                                    <ReactQuill theme="snow" defaultValue={versionInfo.change_log} onChange={onChangeLogChange} readOnly={mode == 'view'} />
                              </FormGroup>
                              <FormHelperText sx={{ color: '#FF0000' }}>
                                    {errors.change_log?.message ?? ''}
                              </FormHelperText>

                              <TextField
                                    sx={{ display: 'none' }}
                                    {...register('change_log', { required: 'Change log is required' })} />
                        </Box>
                  </DialogContent>

                  <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                        <Button onClick={handleClose} variant="outlined">Close</Button>
                        {
                              mode == "edit" &&
                              <LoadingButton
                                    isLoading={apiAction.isLoading}
                                    label="Update"
                                    onClick={handleSubmit(onSubmit)}
                                    loadingIconSize={20}
                                    disabled={!isDirty} />
                        }
                  </StyledDialogAction>
            </Dialog>
      )
}

export default AppVersionAction;