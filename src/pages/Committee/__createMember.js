import React, { useEffect } from "react";
import * as yup from "yup";
import { Button, Checkbox, Dialog, DialogContent, FormControlLabel, TextField, Typography } from "@mui/material";
import { Box } from "@mui/system";
import { Controller, useForm } from "react-hook-form";
import { useMember, useMetaData, useNewRows } from "../../features";
import { useNoti } from "../../providers";
import { Close } from "@mui/icons-material";
import { StyledDialogAction, StyledDialogHeader, StyledIconButton, Dropdown, TextBox, LoadingButton, TYDatePicker } from '../../components';
import { yupResolver } from "@hookform/resolvers/yup";
import NRCBox from "../../components/Inputs/Nrc";
// import { useState } from "react";
// import dayjs from "dayjs";

const validationSchema = yup.object().shape({
      member_id: yup
        .string()
        .required("ID must be provided.")
        .matches(/^\d+$/, "Invalid value! ID must be a number."),
      mm_name: yup
            .string()
            .required("Member name in Myanmar is required!")
            .matches(/^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u, 'Insert only normal character'),
      father_name: yup
                  .string()
                  .required("Father name in Myanmar is required!")
                  .matches(/^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u, 'Insert only normal character'),
      nrc_no: yup.string().required("NRC number is required!"),
      position_id: yup.string().required("Select the position. It is required!"),
      phone_no: yup
            .string()
            .matches(/^(09|01)[0-9]{6,11}$/, 'Invalid phone number format')
            .required("Phone Number is required!"),
      farm_type_id: yup.string().required("Farm type required to select!"),
      crop_type_id: yup.string().nullable(),
      own_no_of_acre: yup
            .string()
            .matches(/\d/, 'Invalid value, must be number value')
            .required("Own number of acre is required!"),
      rent_no_of_acre: yup
            .string()
            .matches(/\d/, 'Invalid value, must be number value')
            .required("Rent number of acre is required!"),
      gender: yup.string().required("Select the gender. It is required!"),
      member_type: yup.string().required("Select the member type. It is required!"),
      is_disabled: yup.boolean(),
      date_of_birth: yup
            .string()
            .required('Member date of birth is required'),
});


const genders = ['male', 'female'];
const member_types = ['Beneficiary', 'Non-beneficiary'];

/**
 * 
 * @param {String} committeeId Related committee id
 * @param {Boolean} isOpen
 * @param {Function} handleClose
 * @param {Function} onCreateSuccess
 * @returns 
 */
const CreateMemberDialog = (props) => {
      const { isOpen, mode, data } = props.dialogProps;
      const memberData = data;
      const { memberPositions, farmTypes, cropTypes, refreshMetaData } = useMetaData();

      const dataSchema = {
            member_id: data.member_id ?? '',
            mm_name: data.mm_name ?? '',
            father_name: data.father_name ?? '',
            nrc_no: data.nrc_no ?? '',
            position_id: data.position ? { 'id': data.position._id, 'label': data.position.en_name } : '',
            phone_no: data.phone_no ?? '',
            farm_type_id: data.farm_type ? { 'id': data.farm_type._id, 'label': data.farm_type.name } : '',
            crop_type_id: data.crop_type ? { 'id': data.crop_type._id, 'label': data.crop_type.name } : '',
            own_no_of_acre: data.own_no_of_acre ?? '',
            rent_no_of_acre: data.rent_no_of_acre ?? '',
            is_disabled: data.is_disabled ?? false,
            gender: data.gender ? genders.filter(x => x === data.gender && ({ 'id': x, 'label': x })) : '',
            member_type: data.member_type ? member_types.filter(x => x === data.member_type && ({ 'id': x, 'label': x })) : '',
            date_of_birth: data.date_of_birth ?? '',
      };

      const { addNewRow } = useNewRows();
      const { showNoti } = useNoti();
      const { register, setError, handleSubmit, reset, setValue, formState: { errors, isDirty }, control } = useForm({
            resolver: yupResolver(validationSchema),
            defaultValues: dataSchema,
            values: dataSchema,
      });
      const { addNewMember, editMember, apiAction, refreshDialogState } = useMember();

      const onSubmit = (data) => {
            const newData = {
                  ...data,
                  _id: memberData?._id,
                  committee_id: memberData?.committee_id
            };
            if (isDirty) {
                  if (mode == 'view') {
                        props.handleClose();
                  } else if (mode == 'create') {
                        addNewMember(newData).then((addedMember) => {
                              let id = addedMember._id;
                              addNewRow(id);
                              showNoti('New member created successfully', 'success');
                              typeof props.onCreateSuccess === 'function' && props.onCreateSuccess();
                              props.handleClose();
                        }).catch(err => {
                              if (err.data) {
                                    Object.entries(err.data).forEach(([fieldName, message]) => {
                                          setError(fieldName, { type: 'custom', message });
                                    })
                              }
                        });
                  } else if (mode == 'edit') {
                        editMember(newData).then(() => {
                              showNoti('Member edited successfully', 'success');
                              typeof props.onCreateSuccess === 'function' && props.onCreateSuccess();
                              props.handleClose();
                        }).catch(err => {
                              if (err.data) {
                                    Object.entries(err.data).forEach(([fieldName, message]) => {
                                          setError(fieldName, { type: 'custom', message });
                                    })
                              }
                        });
                  }
            } else {
                  props.handleClose();
            }
      }

      useEffect(() => {
            if (isOpen) {
                  refreshMetaData(['farm_type', 'crop_type', 'member_position']);
                  reset();
                  refreshDialogState();
            }
      }, [isOpen]);

      return (
            <Dialog open={isOpen} fullWidth maxWidth="md">

                  <StyledDialogHeader title={mode == 'edit' ? 'Update Member' : "Create New Member"}>
                        <StyledIconButton label={'Close'} onClick={() => props.handleClose()}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>

                  <DialogContent>
                        <Box
                              sx={{ width: { sm: 250, md: 900 }, display: 'grid', gridTemplateColumns: '40% auto', columnGap: '40px', alignItems: 'center' }}
                              component="form"
                              noValidate
                              autoComplete="off"
                        >
                              {/* HIDDEN */}
                              <TextField
                                    sx={{ display: 'none' }}
                                    type="hidden"
                                    value={memberData?.committee_id}
                                    {...register('committee_id', { required: true })} />

                              <Box sx={{ gridColumn: '1/3', display: 'flex', alignItems: 'flex-end', gap: '40px' }}>
                                    <Box sx={{ width: '45%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                          <TextBox
                                                label="Member ID" placeholder="Type member id from member card"
                                                errMsg={errors.member_id?.message}
                                                inputProps={register('member_id')} />

                                          <Dropdown
                                                label='Gender' placeholder="Select gender..."
                                                iniValue={data?.gender ? { 'id': data?.gender, 'label': data?.gender } : null}
                                                dataSource={genders.map(x => ({ 'id': x, 'label': x }))}
                                                errMsg={errors.gender?.message}
                                                sx={{ alignSelf: 'start' }}
                                                selectedOption={val => setValue('gender', val?.id ?? null, { shouldValidate: false, shouldDirty: true })} />
                                          
                                    </Box>

                                    <Box>
                                          <Typography sx={{ margin: 0, opacity: '.7' }}>NRC Number</Typography>
                                          <NRCBox
                                                mode={ mode }
                                                iniValue={ mode == "edit" ? data.nrc_no : "" }
                                                // sx={{ gridColumn: "1/3" }}
                                                errMsg={errors.nrc_no?.message}
                                                onChange={(nrc) => setValue('nrc_no', nrc.mm, { shouldValidate: false, shouldDirty: true })}
                                          />
                                    </Box>
                              </Box>

                              <CheckboxField
                                    name={'is_disabled'}
                                    control={control}
                                    label={'Is disabled ?'}
                                    error={!!errors?.is_disabled}
                                    errorMsg={errors?.is_disabled?.message}
                                    defaultValues={data.is_disabled}
                              />

                              <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                    <Dropdown
                                          label='Position' placeholder="Select position..."
                                          iniValue={data?.position ? { 'id': data?.position?._id, 'label': data?.position?.en_name } : null}
                                          dataSource={memberPositions.map(x => ({ 'id': x._id, 'label': x.en_name }))}
                                          errMsg={errors.position_id?.message}
                                          sx={{ alignSelf: 'start' }}
                                          selectedOption={val => setValue('position_id', val?.id ?? null, { shouldValidate: false, shouldDirty: true })} />

                                    <Dropdown
                                          label='Member Type' placeholder="Select member type..."
                                          iniValue={data?.member_type ? { 'id': data?.member_type, 'label': data?.member_type } : null}
                                          dataSource={member_types.map(x => ({ 'id': x, 'label': x }))}
                                          errMsg={errors.member_type?.message}
                                          sx={{ alignSelf: 'start' }}
                                          selectedOption={val => setValue('member_type', val?.id ?? null, { shouldValidate: false, shouldDirty: true })} />
                              </Box>

                              <TextBox
                                    label="Member Name (MM)" placeholder="Type member name in myanmar ..."
                                    errMsg={errors.mm_name?.message}
                                    inputProps={register('mm_name')} />

                              <Dropdown
                                    label='Farm Type' placeholder="Select farm type..."
                                    iniValue={data?.farm_type ? { 'id': data?.farm_type?._id, 'label': data?.farm_type?.name } : null}
                                    dataSource={farmTypes.map(x => ({ 'id': x._id, 'label': x.name }))}
                                    errMsg={errors.farm_type_id?.message}
                                    sx={{ alignSelf: 'start' }}
                                    selectedOption={val => setValue('farm_type_id', val?.id ?? null, { shouldValidate: false, shouldDirty: true })} />

                              <TextBox
                                    label="Father's Name (MM)" placeholder="Type father's name in myanmar ..."
                                    errMsg={errors.father_name?.message}
                                    inputProps={register('father_name')} />

                              <Dropdown
                                    label='Crop Type' placeholder="Select crop type..."
                                    iniValue={data?.crop_type ? { 'id': data?.crop_type?._id, 'label': data?.crop_type?.name } : null}
                                    dataSource={cropTypes.map(x => ({ 'id': x._id, 'label': x.name }))}
                                    errMsg={errors.crop_type_id?.message}
                                    sx={{ alignSelf: 'start' }}
                                    selectedOption={val => setValue('crop_type_id', val?.id ?? null)} />

                              <TextBox
                                    label="Phone Number" placeholder="Type phone number ..."
                                    errMsg={errors.phone_no?.message}
                                    inputProps={register('phone_no')}
                                    disabled={mode == 'edit' ? true : false}
                              />

                              <TextBox
                                    label="Number of Acre (Own)" placeholder="Type number of acre ..."
                                    errMsg={errors.own_no_of_acre?.message}
                                    inputProps={register('own_no_of_acre')} />

                              <Box>
                                    <DateField
                                          name={'date_of_birth'}
                                          control={control}
                                          label={'Date Of Birth'}
                                          error={!!errors?.date_of_birth}
                                          errorMsg={errors?.date_of_birth?.message}
                                    />
                              </Box>

                              <TextBox
                                    label="Number of Acre (Rent)" placeholder="Type number of acre ..."
                                    errMsg={errors.rent_no_of_acre?.message}
                                    inputProps={register('rent_no_of_acre')} />

                        </Box>
                  </DialogContent>

                  <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                        <Button variant="outlined" onClick={props.handleClose}>Cancel</Button>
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

export default CreateMemberDialog;

// Using TYDatePicker as a form field with controller
const DateField = ({ control, name, label, error, errorMsg }) => {
      return (
            <Controller
                  name={name}
                  control={control}
                  render={({ field: { onChange, onBlur, value } }) => (
                        <TYDatePicker
                              fullWidth={true}
                              label={label}
                              value={value}
                              setDate={(date) => onChange(date)}
                              onBlur={onBlur}
                              error={error}
                              errorMsg={errorMsg}
                        />
                  )}
            />
      );
}

const CheckboxField = ({ control, name, label, defaultValues = false }) => {
      return (
            <Controller
                  name={name}
                  control={control}
                  render={({ field }) => (
                        <FormControlLabel
                              control={<Checkbox {...field} defaultChecked={defaultValues} />}
                              label={label}
                        />
                  )}
            />
      );
}