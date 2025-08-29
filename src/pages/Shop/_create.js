import React, { useEffect, useState } from "react";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button, Dialog, DialogContent, Divider, Grid, TextField, Typography } from "@mui/material";
import { Box } from "@mui/system";
import { Controller, useForm } from "react-hook-form";
import { Dropdown, LoadingButton, LocationFormField, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox, RadioButtonGroup } from "../../components";
import { useMetaData,
            useNewRows,
            useShop, useUser } from "../../features";
import { useNoti } from "../../providers";
import { Close } from "@mui/icons-material";
import ImageUploader from "../../components/Inputs/ImageUploader";
import NRCBox from "../../components/Inputs/Nrc";
import { asymmetricEncrypt } from '../../utils/crypt';

/**
 * 
 * @param {Boolean} isOpen if true, dialog is shown 
 * @param {Function} handleClose if true, dialog is shown
 * @returns 
 */

const shopType = { SHOP: 'shop', PARTNER: 'partner' };

const CreateShopDialog = (props) => {
      const { userData } = useUser();
      const office = {
            id: userData.office_id,
            label: userData.office
      };

      const { addNewRow } = useNewRows();
      const { isOpen, mode, data } = props.dialogProps;
      const [shop, setShop] = useState(null);

      const { showNoti } = useNoti();
      const { regionMeta, townshipMeta } = useMetaData();
      const { 
            getShopListByFilter,
            addShop, 
            editShop, 
            changeStatusFilter, 
            refreshDialogState, apiAction, getShopDetail } = useShop();
      
      const [type, setType] = useState(shop?.shop_type);

      const validationSchema = yup.object().shape({
            shop_type: yup.string().required('Shop type is required!'),
            region: yup.object().required("Region is required!"),
            township: yup.object().required("Township is required!"),
            office_id: yup.string().required("Please select office in the list!"),
            en_name: yup
                  .string()
                  .required("English name field is required!")
                  .matches(/^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u, 'Insert only normal character'),
            mm_name: yup
                  .string()
                  .required("Myanmar name field is required!")
                  .matches(/^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u, 'Insert only normal character'),
            phone_number: yup.string().required("Phone Number is required!"),
            address: yup.string().required("Address field is required!"),

        
            // for partner type
            username: yup
                  .string()
                  .when('shop_type', (st, schema) => {
                        if (st == shopType.PARTNER) return schema.required('Username is required!'); schema.matches(/^(09|01)[0-9]{8,11}$/, 'Username must be a phone number')
                        return schema;
                    }),
            pin_code: mode === 'create' ? yup
                  .string('Pin Code Must be Number')
                  .when('shop_type', (st, schema) => {
                        if (st == shopType.PARTNER) return schema.required('PIN code is required!'); schema.max(6, 'Not More than 6') 
                        return schema;
                  })
                 : yup.string(''),
            confirm_pin: mode === 'create' ? yup
                  .string()
                  .when('shop_type', (st, schema) => {
                        if (st == shopType.PARTNER) return schema.required('Please confirm pin code'); schema.max(6, 'Not More than 6') ; schema.oneOf([yup.ref('pin_code')], 'Pin Code does not match') 
                        return schema;
                  })
                  : yup.string(''),
            shop_owner_en_name: yup
                  .string()
                  .when('shop_type', (st, schema) => {
                        if (st == shopType.PARTNER) return schema.required('Shop owner english name is required!'); schema.matches(/^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u, 'Insert only normal character')
                        return schema;
                  }),
            shop_owner_mm_name: yup
                  .string()
                  .when('shop_type', (st, schema) => {
                        if (st == shopType.PARTNER) return schema.required('Shop owner myanmar name is required!'); schema.matches(/^'?(?:\p{L}\p{M}*)+(?:['\s](?:\p{L}\p{M}*)+)*'?$/u, 'Insert only normal character')
                        return schema;
                  }),
            shop_owner_nrc_no: yup
                  .string()
                  .when('shop_type', (st, schema) => {
                        if (st == shopType.PARTNER) return schema.required('Shop owner NRC number is required!');
                        return schema;
                  }),
            commision_rate: yup.string()
                  .when('shop_type', (st, schema) => {
                        if (st == shopType.PARTNER) return schema.required('Commission rate need to required!');
                        return schema;
                  }),
      });

      const dataSchema = {
            // This style will be needed in Forms with both create and edit view
            region: regionMeta.filter(rig => rig.id == shop?.region?._id)[0] ?? null,
            township: townshipMeta.filter(tsp => tsp.id == shop?.township?._id)[0] ?? null,
            // office_id: officeMeta.filter(of => of.id == shop?.office?._id)[0] ?? null,
            username: shop?.username ?? '',
            pin_code: shop?.pin_code ?? '',
            confirm_pin: shop?.pin_code ?? '',
            en_name: shop?.en_name ?? '',
            mm_name: shop?.mm_name ?? '',
            phone_number: shop?.phone_number ? shop.phone_number.join(', ') : '',
            address: shop?.address ?? '',
            commision_rate: shop?.commision_rate ?? '',
            profile_image_path: shop?.profile_image_path ?? null,
            banner_image_path: shop?.profile_image_path ?? null,
            shop_owner_en_name: shop?.shop_owner_en_name ?? '',
            shop_owner_mm_name: shop?.shop_owner_mm_name ?? '',
            shop_owner_nrc_no: shop?.shop_owner_nrc_no ?? '',
            shop_type: shop?.shop_type ?? '',
      }

      const { register, handleSubmit, setValue, reset, formState: { errors, isSubmitting,isDirty }, control,
                  setError
      } = useForm({
            resolver: yupResolver(validationSchema),
            defaultValues: dataSchema,
            values: dataSchema,
      });

      useEffect(() => {
            if (isOpen) {
                  reset();
                  refreshDialogState();
            }
      }, [isOpen]);

      const onSubmit = (data) => {

            const commonData = {
                  shop_type: data.shop_type,
                  region_id: data?.region?.id,
                  township_id: data?.township?.id,
                  office_id: data?.office_id,
                  en_name: data?.en_name.trim(),
                  mm_name: data?.mm_name.trim(),
                  phone_number: data.phone_number.split(',').map(num => num.trim()),
                  address: data?.address.trim(),
                  profile_image_path: data?.profile_image_path,
                  banner_image_path: data?.banner_image_path,
              };
          
              let submitData = {};
              if (mode === 'edit' && type === shopType.SHOP) {
                  submitData = commonData;
              } else if (mode === 'create' && type === shopType.SHOP) {
                  submitData = commonData;
              } else if (mode === 'create' && type === shopType.PARTNER) {
                  submitData = {
                      ...commonData,
                      username: data?.username.trim(),
                      pin_code: asymmetricEncrypt(data?.pin_code),
                      commision_rate: data?.commision_rate.trim(),
                      shop_owner_mm_name: data?.shop_owner_mm_name,
                      shop_owner_en_name: data?.shop_owner_mm_name,
                      shop_owner_nrc_no: data?.shop_owner_nrc_no
                  };
              } else if (mode === 'edit' && type === shopType.PARTNER) {
                  submitData = {
                      ...commonData,
                      username: data?.username.trim(),
                      pin_code: asymmetricEncrypt(data?.pin_code),
                      commision_rate: data?.commision_rate.trim(),
                      shop_owner_mm_name: data?.shop_owner_mm_name,
                      shop_owner_en_name: data?.shop_owner_mm_name,
                      shop_owner_nrc_no: data?.shop_owner_nrc_no
                  };
              }
            
            const formData = new FormData();
            Object.entries(submitData).forEach(([key, value]) => {
                  formData.append(key, value)
            })

            if (isDirty) {
                  if (mode == 'view') {
                        props.handleClose();
                  } else if (mode == 'create') {
                        addShop(formData).then((newShop) => {
                              let id = newShop._id;
                              addNewRow(id);
                              showNoti('New shop is created successfully!', 'success');
                              props.changeTab(1);
                              changeStatusFilter('inactive');
                              getShopListByFilter();
                              handleOnClose();
                        }).catch(err => {
                              if (err.data) {
                                    Object.entries(err.data).forEach(([fieldName, message]) => {
                                          setError(fieldName, { type: 'custom', message });
                                    })
                              }
                        });
                  } else if (mode == 'edit') {
                        formData.set("_id", shop._id);
                        editShop(formData).then(() => {
                              showNoti('Shop is edited successfully', 'success');
                              getShopListByFilter();
                              handleOnClose();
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

      function handleOnClose() {
            props.handleClose();
      }

      React.useEffect(() => {
            if (mode !== 'create') {
                  getShopDetail(data._id).then(data => {
                        setShop(data);
                  }).catch(errMsg => {
                        showNoti(errMsg, 'error');
                  });
            }
      }, [data._id]);

      React.useEffect(() => {
            if(shop && shop?.shop_type){
                  setType(shop.shop_type)
            }
      },[shop?.shop_type])

      const onOfficeSelect = (office) => {
            setValue('office_id', office?.id || null, { shouldValidate: false });
      }

      const onShopTypeChange = (val) => {
            setType(val);
      }
      return (
            <Dialog fullWidth open={isOpen} scroll='body' maxWidth='md' sx={{ '& .MuiDialog-paper': { width: '50%', height: 'auto' } }}>

                  <StyledDialogHeader title={mode === 'create' ? 'Create New Shop' : 'Edit Shop'} isLoading={isSubmitting}>
                        <StyledIconButton label='Close' onClick={handleOnClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>

                  <DialogContent>

                        <Box component={'form'} sx={{ display: 'flex', flexDirection: 'column', '& .MuiInputBase-root': { mb: 0, mt: 3 } }} noValidate autoComplete="off" gap={2}>

                              {/* SHOP TYPE */}
                              <RadioButtonGroup
                                    data={Object.values(shopType)}
                                    control={control}
                                    name={'shop_type'}
                                    label={'Shop Type'}
                                    errorMessage={errors?.shop_type?.message}
                                    onChange={onShopTypeChange}
                              />


                              {/* LOCATION */}
                              <Caption noDivider label='Location' />
                              <LocationFormField
                                    fields={['region', 'township']}
                                    control={control}
                                    errors={errors}
                                    setValue={setValue}
                                    disable={mode == 'view' ? true : false}
                              />

                              <Dropdown
                                    dataSource={office}
                                    placeholder="Select connected office"
                                    iniValue={office}
                                    selectedOption={onOfficeSelect}
                                    errMsg={errors.office_id?.message}
                                    readOnly={true}
                              />

                              <TextField
                                    sx={{ display: 'none' }}
                                    inputProps={register('office_id')}
                              />


                              {/* SHOP INFO */}
                              <Caption label='Shop Info' />

                              <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
                                    <TextBoxField
                                          name={'mm_name'} control={control}
                                          label="Shop Name (MM)" placeholder='Type shop name in myanmar'
                                          errMsg={errors.mm_name?.message} />
                                    <TextBoxField
                                          name={'en_name'} control={control}
                                          label="Shop Name (EN)" placeholder='Type shop name in english'
                                          errMsg={errors.en_name?.message} />
                              </Box>
                              <TextBoxField
                                    name={'phone_number'} control={control}
                                    label="Contact Phone Numbers" placeholder='e.g 09xxxxxxx, 09xxxxxxx, 09xxxxxxx'
                                    errMsg={errors.phone_number?.message} />
                              <TextBoxField
                                    name={'address'} control={control}
                                    label="Address" placeholder='Type complete shop address'
                                    errMsg={errors.address?.message} />
                              <Grid container direction='row' spacing={2}  sx={{ py: '20px' }}>
                                    <Grid item xs={5} md={5} sm={12} >
                                          <ImageUploader name='profile_image_path' iniImg={shop?.profile_image_path} control={control} setValue={setValue} label={"Logo"} />
                                    </Grid>
                                    <Grid item xs={7} md={7} sm={12} >
                                          <ImageUploader name='banner_image_path' iniImg={shop?.banner_image_path} control={control} setValue={setValue} label={"Banner"} />
                                    </Grid>
                              </Grid>


                              {/* ACCOUNT INFO */}
                              {
                                    shop?.shop_type === shopType.PARTNER || type === shopType.PARTNER ? (
                                    <>
                                          <Caption label='Account Info' />

                                          <TextBoxField
                                                name={'username'} control={control}
                                                label="Username (09xxxx..)" placeholder='Type phone number as a user name (e.g 09xxxxx)'
                                                errMsg={errors.username?.message} />

                                          {
                                                (mode === 'create' || (mode === 'edit' && type === shopType.PARTNER)) && (
                                                      <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
                                                            <TextBoxField
                                                                  name={'pin_code'} control={control}
                                                                  label="PIN Code" placeholder='Type pin code'
                                                                  errMsg={errors.pin_code?.message}
                                                                  type='number'
                                                            />
                                                            <TextBoxField
                                                                  name={'confirm_pin'} control={control}
                                                                  label="Confirm PIN" placeholder='Retype same as PIN code'
                                                                  errMsg={errors.confirm_pin?.message}
                                                                  type='number'
                                                            />
                                                      </Box>
                                                )
                                          }


                                          <Box sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}>
                                                <TextBoxField
                                                      name={'shop_owner_mm_name'} control={control}
                                                      label="Shop Owner Name (MM)" placeholder='Type shop owner name in myanmar'
                                                      errMsg={errors.shop_owner_mm_name?.message} />
                                                <TextBoxField
                                                      name={'shop_owner_en_name'} control={control}
                                                      label="Shop Owner Name (EN)" placeholder='Type shop owner name in english'
                                                      errMsg={errors.shop_owner_en_name?.message}
                                                />
                                          </Box>
                                          <NRCBox
                                                mode={mode}
                                                iniValue={mode == "edit" ? data.shop_owner_nrc_no : ""}
                                                onChange={(nrc) => setValue('shop_owner_nrc_no', nrc.mm, { shouldValidate: false, shouldDirty: true })}
                                                errMsg={errors.shop_owner_nrc_no?.message}
                                          />
                                          <TextBoxField
                                                name={'commision_rate'} control={control}
                                                label="Commission Rate" placeholder='Type commission rate'
                                                errMsg={errors.commision_rate?.message}
                                          />
                                    </>
                                    ):null
                              }

                        </Box>

                  </DialogContent>
                  <StyledDialogAction isError={apiAction.isError} errMsg={apiAction.errorMessage}>
                        <Button variant="outlined" onClick={handleOnClose}>Cancel</Button>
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

export default CreateShopDialog;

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

const Caption = (props) => {
      return (
            <>
                  {!props.noDivider && <Divider sx={{ mt: 2 }} />}
                  <Typography sx={{ mb: 0 }} variant="caption">{props.label}</Typography>
            </>
      )
}