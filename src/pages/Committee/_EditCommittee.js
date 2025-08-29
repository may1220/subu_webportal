import React from 'react';
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { Button, Box } from '@mui/material';
import { Dialog, DialogContent } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import {
      useCommittee,
      useMetaData,
      useOffice
} from '../../features';
import { useNoti } from '../../providers';
import { LoadingButton, LocationFormField, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from '../../components';
import { yupResolver } from '@hookform/resolvers/yup';

/**
 * 
 * @param {Boolean} open true to open dialog false to close dialog
 * @param {Event} onClose event
 * @returns DialogBox
 */
const EditCommitteeDialog = (props) => {
      const committee = props.selected;
      const { offices } = useOffice();
      const { updateCommittee, fetchCommitteeList } = useCommittee();
      const { regionMeta, townshipMeta, villageTractMeta } = useMetaData();
      const { showNoti } = useNoti();
      const office = offices.filter(item => item._id === props.selected._id)[0];

      const validationSchema = yup.object().shape({
            region: yup.object().required("Region is required!"),
            township: yup.object().required("Township is required!"),
            village_tract: yup.object().required("Township is required!"),
            en_committee_name: yup
                  .string()
                  .required('Village name in English is required')
                  .matches(/^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u, 'Insert only normal character'),
            mm_committee_name: yup
                  .string()
                  .required('Village name in Myanmar is required')
                  .matches(/^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u, 'Insert only normal character'),
      });
      const dataSchema = {
            // This style will be needed in Forms with both create and edit view
            region: regionMeta.filter(rig => rig.id == committee?.region_id)[0] ?? null,
            township: townshipMeta.filter(tsp => tsp.id == committee?.township_id)[0] ?? null,
            village_tract: villageTractMeta.filter(tsp => tsp.id == committee?.village_tract_id)[0] ?? null,

            mm_committee_name: committee?.mm_committee_name ?? '',
            en_committee_name: committee?.en_committee_name ?? '',
      }

      const { handleSubmit, setValue, reset, formState: { errors, isDirty }, control } = useForm({
            resolver: yupResolver(validationSchema),
            defaultValues: dataSchema,
            values: dataSchema,
      });



      const onSubmit = (data) => {
            const submitData = {
                  _id: committee._id,
                  region_id: data?.region?.id,
                  township_id: data?.township?.id,
                  village_tract_id: data?.village_tract?.id,
                  mm_committee_name: data?.mm_committee_name,
                  en_committee_name: data?.en_committee_name
            }
            updateCommittee(submitData).then(() => {
                  showNoti('Committee Data is edited successfully!', 'success');
                  fetchCommitteeList();
            }).catch(errMsg => {
                  showNoti(errMsg, 'error');
            }).finally(() => {
                  props.onClose();
            });
      }

      React.useEffect(() => {
            props.open && reset();
            setValue('region_id', office?.region_id)
      }, [props.open]);

      return (
            <Dialog fullWidth open={props.open} scroll='body' maxWidth='md' sx={{ '& .MuiDialog-paper': { width: '50%', height: 'auto' } }}>
                  <StyledDialogHeader title="Edit Committee">
                        <StyledIconButton label="Close" onClick={props.onClose}>
                              <CloseIcon />
                        </StyledIconButton>
                  </StyledDialogHeader>
                  <DialogContent>
                        <Box
                              sx={{ width: { sm: 250, md: 500, lg: 600 } }}
                              component="form"
                              noValidate
                              autoComplete="off"
                        >
                              <LocationFormField
                                    fields={['region', 'township', 'village_tract']}
                                    control={control}
                                    errors={errors}
                                    setValue={setValue}
                              />
                              <TextBoxField
                                    name={'mm_committee_name'} control={control}
                                    label="Village name (MM)*" placeholder='Type village name in myanmar'
                                    errMsg={errors.mm_committee_name?.message} />

                              <TextBoxField
                                    name={'en_committee_name'} control={control}
                                    label="Village name (EN)*" placeholder='Type village name in english'
                                    errMsg={errors.en_committee_name?.message} />
                        </Box>
                  </DialogContent>
                  <StyledDialogAction>
                        <Button variant='outlined' onClick={props.onClose}>Close</Button>
                        <LoadingButton
                              disabled={!isDirty}
                              // isLoading={apiAction.isLoading}
                              label="Update"
                              onClick={handleSubmit(onSubmit)}
                              loadingIconSize={20}
                        />
                  </StyledDialogAction>
            </Dialog>
      )
};
export default EditCommitteeDialog;


/**
 *
 * @param {String} name
 * @param {Function} control
 * @param {String} label
 * @param {String} placeholder
 * @param {String} errMsg
 * @param {Array} inputProps
 * @returns
 */
const TextBoxField = (props) => {
      return (
            <Controller
                  name={props.name}
                  control={props.control}
                  render={({ field: { onChange, value } }) => (
                        <TextBox
                              {...props}
                              value={value} onChange={onChange}
                              errMsg={props.errMsg}
                              placeholder={props.placeholder}
                              label={props.label}
                        />
                  )}
            />
      )
}