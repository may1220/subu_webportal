import { Close } from "@mui/icons-material";
import { Button, Dialog, DialogContent, FormGroup, FormHelperText, FormLabel, InputAdornment } from "@mui/material";
import { Box } from "@mui/system";
import React, { useCallback, useEffect, useState } from "react";
import { useProductCatalog, useProductCategory } from "../../features";
import { useForm } from "react-hook-form";
import { Dropdown, LoadingButton, Quill, StyledDialogAction, StyledDialogHeader, StyledIconButton, TextBox } from "../../components";


/**
 * 
 * @param {Boolean} isOpen if true, dialog is shown 
 * @param {Function} handleClose if true, dialog is shown
 * @returns 
 */
const CreateProductCatalog = (props) => {
      const { createProductCatalog, apiAction, refreshDialogState, getCatalogCode } = useProductCatalog();
      const { getAllProductCategoryList, productCategory } = useProductCategory();

      const [categoryId, setCategoryId] = useState(null);
      const [catalogCode, setCatalogCode] = useState({ codeNo: '', prefix: '' });

      const {
            register,
            handleSubmit,
            setValue,
            reset,
            formState: { errors },
            setError
      } = useForm();

      const handleCategorySelected = async (category_name) => {
            const category = productCategory?.filter(val => val.mm_name == category_name)[0] ?? null;
            setValue('category', category ? category._id : null, { shouldValidate: false });
            setCategoryId(category?._id)
      }

      useEffect(() => {
            if (props.isOpen) {
                  reset();
                  refreshDialogState();
                  getAllProductCategoryList();
            }
      }, [props.isOpen]);

      useEffect(() => {
            if (categoryId != null) {
                  getCatalogCode(categoryId).then(data => {
                        const { code_no, prefix } = data;
                        setCatalogCode(prevState => ({ ...prevState, codeNo: code_no, prefix }));
                        setValue('product_prefix', prefix, { shouldValidate: prefix })
                  });
                  return;
            }
            setCatalogCode(prevState => ({ ...prevState, codeNo: '', prefix: '' }))
            setValue('product_prefix', null, { shouldValidate: false });
      }, [categoryId]);

      const onDescChanges = useCallback((desc) => {
            setValue("desc", desc, {
                  shouldDirty: true,
                  shouldValidate: true,
            });
      }, [])

      const onSubmit = (data) => {
            const submitData = { ...data, unit: data?.unit?.toLowerCase() };
            createProductCatalog(submitData).then(() => {
                  props.handleClose();
            }).catch(err => {
                  if (err.data) {
                        Object.entries(err.data).forEach(([fieldName, message]) => {
                              setError(fieldName, { type: 'custom', message });
                        })
                  }
            })
      }

      const ALPHA_DASH_REGEX = /^[a-zA-Z]/;

      return (
            <Dialog open={props.isOpen}>
                  <StyledDialogHeader title="Create New Product List">
                        <StyledIconButton label="Close" onClick={props.handleClose}>
                              <Close />
                        </StyledIconButton>
                  </StyledDialogHeader>
                  <DialogContent sx={{ width: { xs: 300, sm: 300, md: 500, lg: 550 } }}>
                        <Box
                              sx={{ width: "100%" }}
                              component="form"
                              noValidate
                              autoComplete="off"
                        >
                              <TextBox
                                    label="Product Name"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.product_name)}
                                    helperText={errors.product_name?.message ?? ''}
                                    inputProps={register('product_name')}
                                    {
                                    ...register('product_name', {
                                          required: 'Product name is required'
                                    })
                                    }
                              />

                              <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr', md: '3fr 1fr' }, gap: '10px' }}>
                                    <Dropdown
                                          dataSource={productCategory.map(p => p.mm_name)}
                                          placeholder="Select Category"
                                          selectedOption={handleCategorySelected}
                                          errMsg={errors.category?.message}
                                    />
                                    {/* Hidden for category */}
                                    <input style={{ display: 'none' }} {...register('category', { required: 'Category is required' })} />
                                    <Box>
                                          <TextBox
                                                label="Code"
                                                sx={{ minWidth: "100%" }}
                                                // value={catalogCode.prefix}
                                                error={Boolean(errors.product_prefix)}
                                                helperText={errors.product_prefix?.message ?? ''}
                                                InputLabelProps={{ shrink: true }}
                                                inputProps={register('product_prefix')}
                                                {
                                                ...register('product_prefix', {
                                                      required: 'Prefix is required'
                                                })
                                                }
                                                InputProps={{
                                                      endAdornment: <InputAdornment position="end">| {catalogCode.codeNo || '0001'}</InputAdornment>,
                                                      readOnly: Boolean(catalogCode.prefix)
                                                }}
                                                onKeyDown={(event) => {
                                                      if (!ALPHA_DASH_REGEX.test(event.key)) {
                                                            event.preventDefault();
                                                      }
                                                }}
                                          />
                                    </Box>
                              </Box>

                              <TextBox
                                    label="Brand Name"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.product_name)}
                                    helperText={errors.product_name?.message ?? ''}
                                    inputProps={register('manufacture')}
                                    {
                                    ...register('manufacture', {
                                          required: 'Brand name is required'
                                    })
                                    }
                              />

                              {/* content with react-quill */}
                              <FormGroup sx={{ display: "flex", gap: 1 }}>
                                    <FormLabel>Description</FormLabel>
                                    <Quill handler={(desc) => onDescChanges(desc)} initialValue={catalogCode?.description || ''} />
                                    <FormHelperText sx={{ color: "#FF0000" }}>
                                          {errors.description?.message || ""}
                                    </FormHelperText>
                              </FormGroup>

                              <TextBox
                                    label="Remark (internal use only)"
                                    sx={{ minWidth: "100%" }}
                                    error={Boolean(errors.remark)}
                                    helperText={errors.remark?.message ?? ''}
                                    inputProps={register('unit')}
                                    {
                                    ...register('remark')
                                    }
                              />
                              <Box sx={{ display: "flex", flexWrap: 'wrap', gap: '10px' }}>
                                    <TextBox
                                          label="Unit"
                                          sx={{ minWidth: "100%" }}
                                          error={Boolean(errors.unit)}
                                          helperText={errors.unit?.message ?? ''}
                                          inputProps={register('unit')}
                                          {
                                          ...register('unit', {
                                                required: 'Unit is required'
                                          })
                                          }
                                    />
                                    <TextBox
                                          label="Price"
                                          sx={{ minWidth: "100%" }}
                                          error={Boolean(errors.price)}
                                          helperText={errors.price?.message ?? ''}
                                          inputProps={register('price')}
                                          {
                                          ...register('price', {
                                                required: 'Price is required'
                                          })
                                          }
                                    />
                                    <TextBox
                                          label="Cost"
                                          sx={{ minWidth: "100%" }}
                                          error={Boolean(errors.cost)}
                                          helperText={errors.cost?.message ?? ''}
                                          inputProps={register('cost')}
                                          {
                                          ...register('cost', {
                                                required: 'Cost is required'
                                          })
                                          }
                                    />
                                    <TextBox
                                          label="Margin %"
                                          sx={{ minWidth: "100%" }}
                                          error={Boolean(errors.margin)}
                                          helperText={errors.margin?.message ?? ''}
                                          inputProps={register('margin')}
                                          {
                                          ...register('margin', {
                                                required: 'Margin is required'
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

export default CreateProductCatalog;